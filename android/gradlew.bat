@echo off
rem Xue Hanyu Gradle bootstrap (Windows). Downloads the PINNED Gradle distribution once, verifies SHA-256, runs it.
rem The official gradle-wrapper.jar is not included; to use it later run:  gradle wrapper --gradle-version 8.11.1
setlocal
set "VERSION=8.11.1"
if not defined XUEHANYU_GRADLE_SHA256 set "XUEHANYU_GRADLE_SHA256=f397b287023acdba1e9f6fc5ea72d22dd63669d59ed4a289a29b1a76eee151c6"
if not defined XUEHANYU_GRADLE_URL set "XUEHANYU_GRADLE_URL=https://services.gradle.org/distributions/gradle-%VERSION%-bin.zip"
if not defined XUEHANYU_GRADLE_HOME set "XUEHANYU_GRADLE_HOME=%USERPROFILE%\.xuehanyu-gradle"
set "DIST=%XUEHANYU_GRADLE_HOME%\gradle-%VERSION%"
if not exist "%DIST%\bin\gradle.bat" (
  echo gradlew: downloading Gradle %VERSION% ...
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0gradle\bootstrap.ps1" -Version "%VERSION%" -Url "%XUEHANYU_GRADLE_URL%" -Sha256 "%XUEHANYU_GRADLE_SHA256%" -Cache "%XUEHANYU_GRADLE_HOME%"
  if errorlevel 1 exit /b 1
)
if not defined JAVA_HOME ( where java >nul 2>nul || ( echo gradlew: Java not found. Install JDK 21 and set JAVA_HOME. 1>&2 & exit /b 1 ) )
cd /d "%~dp0"
call "%DIST%\bin\gradle.bat" %*
exit /b %ERRORLEVEL%
