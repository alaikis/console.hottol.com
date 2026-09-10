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
                        BUN_VERSION="1.4.2"
                        mkdir -p "$HOME/.bun/bin"
                        # 尝试多个镜像源
                        for url in \
                            "https://gitee.com/mirrors/bun/releases/download/v${BUN_VERSION}/bun-linux-x64.zip" \
                            "https://registry.npmmirror.com/-/binary/bun/v${BUN_VERSION}/bun-linux-x64.zip" \
                            "https://mirror.ghproxy.com/https://github.com/oven-sh/bun/releases/download/bun-v${BUN_VERSION}/bun-linux-x64.zip"; do
                            echo "Trying: $url"
                            if curl -fsSL --connect-timeout 30 --max-time 120 "$url" -o /tmp/bun.zip 2>/dev/null; then
                                if unzip -q /tmp/bun.zip -d /tmp 2>/dev/null; then
                                    mv /tmp/bun-linux-x64/bun "$HOME/.bun/bin/" 2>/dev/null && break
                                fi
                            fi
                        done
                        chmod +x "$HOME/.bun/bin/bun" 2>/dev/null
                        rm -rf /tmp/bun.zip /tmp/bun-linux-x64 2>/dev/null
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
