@echo off
setlocal
pushd "%~dp0" || exit /b 1
where go >nul 2>nul || (echo Install Go 1.22+ from go.dev/dl first. & goto fail)
set GOWORK=off
set GOPROXY=off
set GOTOOLCHAIN=local
go test ./... || goto fail
go run ./pack || goto fail
popd
pause
exit /b 0
:fail
popd
pause
exit /b 1
