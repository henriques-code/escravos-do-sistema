# Grava a chave da ElevenLabs no .env sem a mostrar no ecrã nem a enviar para lado nenhum.
$envFile = Join-Path $PSScriptRoot "..\.env"
$secure = Read-Host "Cola a chave ElevenLabs (nao aparece no ecra) e carrega Enter" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
$key = [Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr).Trim()
[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)

if (-not $key) { Write-Host "Nada colado. Corre outra vez."; exit 1 }

$lines = Get-Content $envFile -Encoding UTF8
if ($lines -match '^ELEVENLABS_API_KEY=') {
  $lines = $lines -replace '^ELEVENLABS_API_KEY=.*', "ELEVENLABS_API_KEY=$key"
} else {
  $lines += "ELEVENLABS_API_KEY=$key"
}
[IO.File]::WriteAllLines((Resolve-Path $envFile), $lines, (New-Object Text.UTF8Encoding $false))
Write-Host "Chave gravada no .env ($($key.Length) caracteres). Podes voltar ao chat."
