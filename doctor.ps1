<#
.SYNOPSIS
    dsh-collab-workbench 诊断脚本 —— 排查"装了但用不了"的问题。

.DESCRIPTION
    逐项检查并给出可执行的修复建议：
      1. 插件文件是否就位
      2. profile 是否注册了插件
      3. config.json 是否有效
      4. workspaceRoot 是否可写
      5. 各 agent 实例是否可达（HTTP 探活）
      6. 各 agent 的凭据文件是否存在
      7. 端口是否被占用
      8. Node 版本是否满足

.PARAMETER DshHome
    宿主 DSH 的 home 目录。

.PARAMETER Profile
    profile 名称，默认 web。

.EXAMPLE
    .\doctor.ps1 -DshHome "D:\DSH\home"
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$DshHome,
    [string]$Profile = 'web'
)

$ErrorActionPreference = 'Continue'
$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$fail = 0
$warn = 0

function Title($t) { Write-Host "`n$t" -ForegroundColor Cyan }
function Ok($m)    { Write-Host "  OK   $m" -ForegroundColor Green }
function Warn($m)  { Write-Host "  WARN $m" -ForegroundColor Yellow; $script:warn++ }
function Err($m, $fix) {
    Write-Host "  FAIL $m" -ForegroundColor Red
    if ($fix) { Write-Host "       → $fix" -ForegroundColor DarkGray }
    $script:fail++
}
function Info($m)  { Write-Host "       $m" -ForegroundColor DarkGray }

Write-Host ('=' * 62) -ForegroundColor DarkGray
Write-Host ' dsh-collab-workbench 诊断' -ForegroundColor White
Write-Host ('=' * 62) -ForegroundColor DarkGray

# ---------------------------------------------------------------------------
Title '[1] Node 环境'
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
    Err '找不到 node 命令' "安装 Node.js ≥ 20，或把 node 加入 PATH"
} else {
    $v = (& node -v) -replace '^v', ''
    $major = [int]($v -split '\.')[0]
    if ($major -ge 20) { Ok "node $v" } else { Warn "node $v（建议 ≥ 20）" }
}

# ---------------------------------------------------------------------------
Title '[2] DSH_HOME 与 profile'
if (-not (Test-Path $DshHome)) {
    Err "DSH_HOME 不存在: $DshHome" '确认 DSH 的 home 目录（不是安装目录）'
} else {
    Ok "DSH_HOME: $DshHome"
    $profileDir = Join-Path $DshHome "profiles\$Profile"
    if (Test-Path $profileDir) { Ok "profile: $profileDir" }
    else { Err "profile 目录不存在: $profileDir" '先启动一次 DSH 让它初始化 profile' }
}

# ---------------------------------------------------------------------------
Title '[3] 插件文件'
$pluginDir = Join-Path $DshHome "profiles\$Profile\node_modules\collab-shell"
if (-not (Test-Path $pluginDir)) {
    Err "插件未安装: $pluginDir" '运行 .\install.ps1 -DshHome "' + $DshHome + '"'
} else {
    Ok "插件目录: $pluginDir"
    foreach ($f in @('lib\index.js', 'lib\client.js', 'lib\config.js', 'package.json', 'cordis.patch.yml')) {
        $p = Join-Path $pluginDir $f
        if (Test-Path $p) {
            $size = (Get-Item $p).Length
            Ok ("{0}  ({1:N0} bytes)" -f $f, $size)
        } else {
            Err "缺少 $f" '重新运行 install.ps1'
        }
    }
    # 客户端是否为最新（简单比对大小）
    $srcClient = Join-Path $repoRoot 'lib\client.js'
    $dstClient = Join-Path $pluginDir 'lib\client.js'
    if ((Test-Path $srcClient) -and (Test-Path $dstClient)) {
        $a = (Get-Item $srcClient).Length; $b = (Get-Item $dstClient).Length
        if ($a -ne $b) { Warn "client.js 与仓库不一致（仓库 $a / 已装 $b），可能装的是旧版" }
    }
}

# ---------------------------------------------------------------------------
Title '[4] profile 注册（关键：dsh.profile.bundles）'
$pkgPath = Join-Path $DshHome "profiles\$Profile\package.json"
if (-not (Test-Path $pkgPath)) {
    Err "找不到 $pkgPath" '运行 install.ps1 自动创建'
} else {
    try {
        $pkg = Get-Content $pkgPath -Raw -Encoding UTF8 | ConvertFrom-Json
        $bundles = @()
        if ($pkg.dsh -and $pkg.dsh.profile -and $pkg.dsh.profile.bundles) {
            $bundles = @($pkg.dsh.profile.bundles)
        }
        if ($bundles -contains 'collab-shell') {
            Ok 'dsh.profile.bundles 已包含 collab-shell（会被加载）'
        } else {
            Err 'dsh.profile.bundles 里没有 collab-shell → 插件不会被加载' '重新运行 install.ps1（它会把名字加进 bundles）'
            Info ("当前 bundles: " + ($bundles -join ', '))
        }
        # dependencies 里有但不是 file: 指向本仓库 → 提示
        if ($pkg.dependencies.'collab-shell') {
            Info ("dependencies.collab-shell = " + $pkg.dependencies.'collab-shell')
        } else {
            Warn 'dependencies 里没有 collab-shell（若手动复制的 node_modules 可忽略）'
        }
    } catch {
        Err "package.json 解析失败: $($_.Exception.Message)" '检查 JSON 语法'
    }
}

# 用户 patch 层（可选，不影响加载，但要能解析）
$patchPath = Join-Path $DshHome "profiles\$Profile\cordis.patch.yml"
if (Test-Path $patchPath) {
    Ok "cordis.patch.yml 存在（用户 patch 层）"
} else {
    Info 'cordis.patch.yml 不存在（可选，DSH 首次启动会生成）'
}

# ---------------------------------------------------------------------------
Title '[5] config.json'
$cfgPath = Join-Path $repoRoot 'config.json'
$cfg = $null
if (-not (Test-Path $cfgPath)) {
    Warn '没有 config.json，将使用内置默认值' 'Copy-Item config.example.json config.json 然后编辑'
} else {
    try {
        $cfg = Get-Content $cfgPath -Raw -Encoding UTF8 | ConvertFrom-Json
        Ok "config.json 可解析: $cfgPath"
    } catch {
        Err "config.json 不是合法 JSON: $($_.Exception.Message)" '检查是否有语法错误（多余逗号/引号）'
    }
}

# 读取生效配置（环境变量可能覆盖）
Push-Location $repoRoot
try {
    $eff = & node -e "import('./lib/config.js').then(m=>console.log(JSON.stringify(m.config)))" 2>$null | ConvertFrom-Json
    if ($eff) { Ok "生效配置已加载（agents: $($eff.agents.Count) 个）" }
    else { Err '无法加载 lib/config.js' '确认 lib/config.js 存在且语法正确' }
} catch {
    Err "加载配置模块异常: $($_.Exception.Message)"
} finally { Pop-Location }

# ---------------------------------------------------------------------------
Title '[6] workspaceRoot'
if ($eff -and $eff.workspaceRoot) {
    $ws = $eff.workspaceRoot
    if (Test-Path $ws) {
        Ok "workspaceRoot 存在: $ws"
        try {
            $probe = Join-Path $ws ".write-probe-$(Get-Random)"
            'probe' | Out-File $probe -Encoding utf8 -ErrorAction Stop
            Remove-Item $probe -Force
            Ok 'workspaceRoot 可写'
        } catch {
            Err "workspaceRoot 不可写: $($_.Exception.Message)" '换一个有写权限的目录'
        }
    } else {
        Warn "workspaceRoot 不存在: $ws（首次运行时会自动创建）"
    }
}

# ---------------------------------------------------------------------------
Title '[7] agent 实例与凭据'
if ($eff -and $eff.agents) {
    foreach ($a in $eff.agents) {
        $label = "$($a.id) (:$($a.port))"

        # 凭据
        $cred = Join-Path $a.home '.credentials.yaml'
        if (Test-Path $cred) {
            $c = Get-Content $cred -Raw
            if ($c -match 'DEEPSEEK_API_KEY:\s*sk-') { Ok "$label 凭据已配置" }
            elseif ($c -match 'DEEPSEEK_API_KEY\s*=') { Err "$label 凭据格式错误（用了 = 而非 :）" 'YAML 需要 DEEPSEEK_API_KEY: sk-xxx' }
            else { Warn "$label .credentials.yaml 里没找到 DEEPSEEK_API_KEY" }
        } else {
            Err "$label 缺少凭据文件: $cred" '创建该文件并写入 DEEPSEEK_API_KEY: sk-xxx'
        }

        # 探活
        try {
            $r = Invoke-WebRequest -Uri "http://127.0.0.1:$($a.port)/dsh-market/status" -TimeoutSec 3 -UseBasicParsing -ErrorAction Stop
            Ok "$label 实例在线（HTTP $($r.StatusCode)）"
        } catch {
            $inUse = Test-NetConnection -ComputerName 127.0.0.1 -Port $a.port -InformationLevel Quiet -WarningAction SilentlyContinue
            if ($inUse) { Warn "$label 端口被占用，但不是 DSH 实例（HTTP 无响应）" }
            else { Warn "$label 实例未启动（端口 $($a.port) 无监听）" }
        }
    }
} else {
    Warn '未读到 agents 配置，跳过实例检查'
}

# ---------------------------------------------------------------------------
Write-Host ''
Write-Host ('=' * 62) -ForegroundColor DarkGray
if ($fail -eq 0 -and $warn -eq 0) {
    Write-Host ' 全部通过 ' -ForegroundColor Green
    exit 0
} elseif ($fail -eq 0) {
    Write-Host " 有 $warn 项警告，通常不影响启动 " -ForegroundColor Yellow
    exit 0
} else {
    Write-Host " 有 $fail 项失败、$warn 项警告，请按上面 → 的建议修复 " -ForegroundColor Red
    exit 2
}
