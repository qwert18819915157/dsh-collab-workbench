<#
.SYNOPSIS
    dsh-collab-workbench 安装脚本 —— 把插件装进指定的 DSH profile。

.DESCRIPTION
    自动完成：
      1. 校验 DSH_HOME 与 profile
      2. 创建 node_modules\collab-shell 目录（手动安装最容易漏的一步）
      3. 复制 lib/ + package.json + cordis.patch.yml
      4. 生成 config.json（若不存在，从 config.example.json 复制）
      5. 在 profile 的 cordis.patch.yml 注册插件（自动备份原文件）
      6. 健康检查

    本脚本可重复运行（幂等），不会破坏已有配置。

.PARAMETER DshHome
    宿主 DSH 的 home 目录，例如 D:\DSH\home 或 C:\Users\you\dsh-home。
    必须已存在（先装好 DSH 并至少启动过一次）。

.PARAMETER Profile
    profile 名称，默认 web。

.PARAMETER SkipRegister
    只复制文件、不改 profile 的 cordis.patch.yml。

.EXAMPLE
    .\install.ps1 -DshHome "D:\DSH\home"

.EXAMPLE
    .\install.ps1 -DshHome "C:\Users\me\dsh-home" -Profile web
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string]$DshHome,

    [string]$Profile = 'web',

    [switch]$SkipRegister
)

$ErrorActionPreference = 'Stop'
$script:issues = @()

function Write-Step($msg) { Write-Host "`n[$msg]" -ForegroundColor Cyan }
function Write-Ok($msg)   { Write-Host "  OK   $msg" -ForegroundColor Green }
function Write-Warn($msg) { Write-Host "  WARN $msg" -ForegroundColor Yellow }
function Write-Err($msg)  { Write-Host "  FAIL $msg" -ForegroundColor Red; $script:issues += $msg }

# ---------------------------------------------------------------------------
Write-Step '1/6 校验参数'

$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not (Test-Path (Join-Path $repoRoot 'lib\index.js'))) {
    Write-Err "当前目录不像插件仓库根：$repoRoot"
    Write-Host '       请在 clone 下来的仓库根目录运行本脚本。' -ForegroundColor DarkGray
    exit 1
}
Write-Ok "仓库根: $repoRoot"

if (-not (Test-Path $DshHome)) {
    Write-Err "DSH_HOME 不存在: $DshHome"
    Write-Host '       请先安装并启动一次 DSH，确认它的 home 目录位置。' -ForegroundColor DarkGray
    exit 1
}
$DshHome = (Resolve-Path $DshHome).Path
Write-Ok "DSH_HOME: $DshHome"

$profileDir = Join-Path $DshHome "profiles\$Profile"
if (-not (Test-Path $profileDir)) {
    Write-Warn "profile 目录不存在: $profileDir"
    Write-Host "       DSH 首次启动会自动创建；如果你还没启动过 DSH，请先启动一次再运行本脚本。" -ForegroundColor DarkGray
    $ans = Read-Host '       是否现在创建该目录继续安装？(y/N)'
    if ($ans -notmatch '^[Yy]') { Write-Host '       已取消。'; exit 1 }
    New-Item -ItemType Directory -Path $profileDir -Force | Out-Null
    Write-Ok "已创建 $profileDir"
} else {
    Write-Ok "profile 目录: $profileDir"
}

# ---------------------------------------------------------------------------
Write-Step '2/6 创建插件目录'

$pluginDir = Join-Path $profileDir 'node_modules\collab-shell'
$pluginLibDir = Join-Path $pluginDir 'lib'
foreach ($d in @($pluginDir, $pluginLibDir)) {
    if (-not (Test-Path $d)) {
        New-Item -ItemType Directory -Path $d -Force | Out-Null
        Write-Ok "创建 $d"
    } else {
        Write-Ok "已存在 $d"
    }
}

# ---------------------------------------------------------------------------
Write-Step '3/6 复制插件文件'

try {
    Copy-Item (Join-Path $repoRoot 'lib\*') $pluginLibDir -Force
    Copy-Item (Join-Path $repoRoot 'package.json') $pluginDir -Force
    Copy-Item (Join-Path $repoRoot 'cordis.patch.yml') $pluginDir -Force
    Write-Ok '已复制 lib/ package.json cordis.patch.yml'
} catch {
    Write-Err "复制失败: $($_.Exception.Message)"
    exit 1
}

$checkFiles = @('lib\index.js', 'lib\client.js', 'lib\config.js', 'package.json', 'cordis.patch.yml')
foreach ($f in $checkFiles) {
    if (Test-Path (Join-Path $pluginDir $f)) { Write-Ok "校验 $f" }
    else { Write-Err "缺少 $f" }
}

# ---------------------------------------------------------------------------
Write-Step '4/6 生成配置'

$cfgPath = Join-Path $repoRoot 'config.json'
$examplePath = Join-Path $repoRoot 'config.example.json'
if (Test-Path $cfgPath) {
    Write-Ok "config.json 已存在，保留不动"
} elseif (Test-Path $examplePath) {
    Copy-Item $examplePath $cfgPath -Force
    Write-Ok '已从 config.example.json 生成 config.json'
    Write-Warn '请打开 config.json，把 workspaceRoot 和各 agent 的 home/port 改成你自己的'
} else {
    Write-Warn '未找到 config.example.json，将使用内置默认值'
}

# ---------------------------------------------------------------------------
Write-Step '5/6 注册插件到 profile'

# DSH 的加载机制（源码 @deepseek-ai/dsh-app-boot profile 模块）：
#   profile/package.json 里的 dsh.profile.bundles 是一个有序 bundle 列表，
#   每个 bundle 是 npm 包，其 manifest 声明 dsh.bundle.patch 指向自己的 patch 文件；
#   DSH 按顺序把这些 patch 应用到空树上，再叠加 profile 自己的 cordis.patch.yml。
# 因此：**插件必须出现在 dsh.profile.bundles 里才会被加载**，
#       只复制文件或只改 cordis.patch.yml 都不够。

$pkgPath = Join-Path $profileDir 'package.json'

if ($SkipRegister) {
    Write-Warn '按参数跳过注册（-SkipRegister）'
    Write-Host @"

       请手动编辑：$pkgPath

       1) 在 dependencies 加入（路径改成你的仓库位置）：

            "collab-shell": "file:$repoRoot"

       2) 在 dsh.profile.bundles 数组末尾加入：

            "collab-shell"

       改完重启 DSH 桌面壳。

"@ -ForegroundColor DarkGray
} else {
    if (-not (Test-Path $pkgPath)) {
        # 全新 profile：按 DSH 模板初始化一个最小 package.json
        $init = [ordered]@{
            name    = "dsh-profile-$Profile"
            private = $true
            dependencies = [ordered]@{ 'collab-shell' = "file:$repoRoot" }
            dsh     = [ordered]@{
                profile = [ordered]@{
                    bundles = @('@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app', 'collab-shell')
                }
            }
        }
        $json = $init | ConvertTo-Json -Depth 10
        [System.IO.File]::WriteAllText($pkgPath, $json, [System.Text.UTF8Encoding]::new($false))
        Write-Ok "已创建 $pkgPath 并注册 collab-shell"
    } else {
        $backup = "$pkgPath.bak-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
        Copy-Item $pkgPath $backup -Force
        Write-Ok "已备份 profile 配置 → $(Split-Path -Leaf $backup)"

        try {
            $pkg = Get-Content $pkgPath -Raw -Encoding UTF8 | ConvertFrom-Json
        } catch {
            Write-Err "profile package.json 解析失败: $($_.Exception.Message)"
            exit 1
        }

        # --- 1) dependencies ---
        if (-not $pkg.dependencies) {
            $pkg | Add-Member -NotePropertyName 'dependencies' -NotePropertyValue ([PSCustomObject]@{}) -Force
        }
        $depValue = "file:" + ($repoRoot -replace '\\', '/')
        if ($pkg.dependencies.PSObject.Properties.Name -contains 'collab-shell') {
            $pkg.dependencies.'collab-shell' = $depValue
            Write-Ok 'dependencies 已有 collab-shell，已更新路径'
        } else {
            $pkg.dependencies | Add-Member -NotePropertyName 'collab-shell' -NotePropertyValue $depValue -Force
            Write-Ok "dependencies 已加入 collab-shell = $depValue"
        }

        # --- 2) dsh.profile.bundles（关键） ---
        if (-not $pkg.dsh) {
            $pkg | Add-Member -NotePropertyName 'dsh' -NotePropertyValue ([PSCustomObject]@{}) -Force
        }
        if (-not $pkg.dsh.profile) {
            $pkg.dsh | Add-Member -NotePropertyName 'profile' -NotePropertyValue ([PSCustomObject]@{ bundles = @() }) -Force
        }
        if (-not $pkg.dsh.profile.bundles) {
            $pkg.dsh.profile | Add-Member -NotePropertyName 'bundles' -NotePropertyValue @() -Force
        }

        $bundles = @($pkg.dsh.profile.bundles)
        if ($bundles -contains 'collab-shell') {
            Write-Ok 'dsh.profile.bundles 已包含 collab-shell'
        } else {
            $pkg.dsh.profile.bundles = @($bundles + 'collab-shell')
            Write-Ok 'dsh.profile.bundles 已追加 collab-shell（加载列表）'
        }

        $outJson = $pkg | ConvertTo-Json -Depth 20
        [System.IO.File]::WriteAllText($pkgPath, $outJson, [System.Text.UTF8Encoding]::new($false))
        Write-Ok "已写回 $pkgPath"

        Write-Host ''
        Write-Host '       当前 bundles 顺序：' -ForegroundColor DarkGray
        $pkg.dsh.profile.bundles | ForEach-Object { Write-Host "         - $_" -ForegroundColor DarkGray }
    }
}

# ---------------------------------------------------------------------------
Write-Step '6/6 健康检查'

# 语法检查（node 可用时）
$node = Get-Command node -ErrorAction SilentlyContinue
if ($node) {
    $syntaxOk = $true
    foreach ($f in @('index.js', 'client.js', 'config.js')) {
        $p = Join-Path $pluginLibDir $f
        if (Test-Path $p) {
            & node --check $p 2>$null
            if ($LASTEXITCODE -ne 0) { Write-Err "$f 语法检查未通过"; $syntaxOk = $false }
        }
    }
    if ($syntaxOk) { Write-Ok 'JS 语法检查通过' }

    # 配置加载检查
    Push-Location $repoRoot
    try {
        & node -e "import('./lib/config.js').then(m=>{const c=m.config;if(!c.workspaceRoot||!c.agents.length)process.exit(1);console.log('  OK   配置可加载: '+c.agents.length+' 个 agent')})" 2>$null
        if ($LASTEXITCODE -ne 0) { Write-Err '配置加载失败，请检查 config.json' }
    } finally { Pop-Location }
} else {
    Write-Warn '未找到 node，跳过语法与配置检查'
}

# ---------------------------------------------------------------------------
Write-Host ''
Write-Host ('=' * 62) -ForegroundColor DarkGray

if ($script:issues.Count -eq 0) {
    Write-Host ' 安装完成 ' -ForegroundColor Green -NoNewline
    Write-Host "(profile=$Profile)" -ForegroundColor DarkGray
    Write-Host @"

 接下来：

 1. 编辑 config.json，把 workspaceRoot 和每个 agent 的 home/port 改成你自己的
 2. 确认每个 agent 的 DSH_HOME 下有自己的 .credentials.yaml（内容形如
    DEEPSEEK_API_KEY: sk-xxxx）
 3. 重启 DSH 桌面壳
 4. 侧边栏应出现「多 Agent 协作」入口

 出问题先跑诊断脚本：  .\doctor.ps1 -DshHome "$DshHome"

"@ -ForegroundColor Gray
    exit 0
} else {
    Write-Host ' 安装完成，但有问题需要处理 ' -ForegroundColor Yellow
    $script:issues | ForEach-Object { Write-Host "   - $_" -ForegroundColor Red }
    exit 2
}
