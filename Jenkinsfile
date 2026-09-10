pipeline {
    agent any

    environment {
        BUN_INSTALL_MIRROR = 'https://mirror.ghproxy.com/https://github.com/oven-sh/bun/releases/download'
    }

    stages {
        stage('Install Bun') {
            steps {
                sh '''
                    if ! command -v bun &>/dev/null; then
                        BUN_VERSION=$(curl -sL "https://api.github.com/repos/oven-sh/bun/releases/latest" 2>/dev/null | grep -o '"tag_name": "v[^"]*"' | cut -d'"' -f4 | sed 's/v//') || true
                        if [ -z "$BUN_VERSION" ]; then
                            BUN_VERSION="1.4.2"
                        fi
                        BUN_MIRROR="https://mirror.ghproxy.com/https://github.com/oven-sh/bun/releases/download"
                        mkdir -p "$HOME/.bun/bin"
                        curl -fsSL "${BUN_MIRROR}/bun-v${BUN_VERSION}/bun-linux-x64.zip" -o /tmp/bun.zip || \
                        curl -fsSL "${BUN_MIRROR}/bun-${BUN_VERSION}/bun-linux-x64.zip" -o /tmp/bun.zip
                        unzip -q /tmp/bun.zip -d /tmp
                        mv /tmp/bun-linux-x64/bun "$HOME/.bun/bin/"
                        chmod +x "$HOME/.bun/bin/bun"
                        rm -rf /tmp/bun.zip /tmp/bun-linux-x64
                    fi
                    export BUN_INSTALL="$HOME/.bun"
                    export PATH="$BUN_INSTALL/bin:$PATH"
                    bun --version
                '''
            }
        }

        stage('Checkout') {
            steps {
                sh 'rm -rf .git'
                sh 'git config --global url."https://gh-proxy.com/https://github.com/".insteadOf https://github.com/'
                sh 'ulimit -n 65535'
            }
        }

        stage('Build') {
            steps {
                sh 'chmod +x cmd/build.sh'
                sh './cmd/build.sh'
            }
        }

        stage('Deploy') {
            steps {
                sh 'ansible gateway -m synchronize -a "src=build/ dest=/home/webapps/iam.hottol.com/ mode=push" -vvv'
            }
        }
    }

    post {
        failure {
            sh 'echo "Build failed! Check logs for details."'
        }
        success {
            sh 'echo "Build and deploy successful!"'
        }
    }
}
