pipeline {
    agent any
    
    environment {
        NODE_VERSION = '18'
        PNPM_REGISTRY = 'https://registry.npmmirror.com'
    }
    
    stages {
        stage('Install Node.js') {
            steps {
                sh '''
                    curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | bash -
                    apt-get install -y nodejs
                    node --version
                    npm --version
                '''
            }
        }
        
        stage('Install pnpm') {
            steps {
                sh """
                    npm install -g pnpm --registry=${PNPM_REGISTRY}
                    pnpm --version
                """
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
