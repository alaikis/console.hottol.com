pipeline {
    agent any

    environment {
        BUN_INSTALL_MIRROR = 'https://mirror.ghproxy.com/https://github.com/oven-sh/bun/releases/download'
    }

    stages {
        stage('Install Bun') {
            steps {
                sh '''
                    export BUN_INSTALL_MIRROR="https://mirror.ghproxy.com/https://github.com/oven-sh/bun/releases/download"
                    if ! command -v bun &>/dev/null; then
                        curl -fsSL https://bun.sh/install | bash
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
