pipeline {
    agent any

    parameters {
        // Backend API URL baked into the React bundle at build time (Vite env var)
        string(
            name: 'VITE_API_URL',
            defaultValue: 'http://3.25.69.92:4000/api/v1',
            description: 'Backend API base URL for the frontend build'
        )
    }

    environment {
        // Jenkins credential "dockerhub-creds" (username + password/token)
        // exposes DOCKERHUB_USR and DOCKERHUB_PSW
        DOCKERHUB = credentials('dockerhub-creds')
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Repository checkout successful'
            }
        }

        stage('Verify Project') {
            steps {
                sh '''
                    echo "Project Structure:"
                    ls -la
                    echo "Frontend:"
                    ls -la client
                    echo "Backend:"
                    ls -la server
                '''
            }
        }

        stage('Build Frontend') {
            steps {
                sh '''
                    docker build \
                      --build-arg VITE_API_URL="$VITE_API_URL" \
                      -t "$DOCKERHUB_USR/gp-client:latest" \
                      ./client
                '''
            }
        }

        stage('Build Backend') {
            steps {
                sh '''
                    docker build \
                      -t "$DOCKERHUB_USR/gp-server:latest" \
                      ./server
                '''
            }
        }

        stage('Push Images') {
            steps {
                sh '''
                    echo "$DOCKERHUB_PSW" | docker login \
                      -u "$DOCKERHUB_USR" --password-stdin

                    docker push "$DOCKERHUB_USR/gp-client:latest"
                    docker push "$DOCKERHUB_USR/gp-server:latest"
                '''
            }
        }

        stage('Deploy') {
            steps {
                // Runs the containers on this same EC2 server.
                // Jenkins credential needed:
                //   gp-backend-env : Secret file with the backend environment variables
                withCredentials([file(credentialsId: 'gp-backend-env', variable: 'BACKEND_ENV_FILE')]) {
                    sh '''
                        bash deploy/deploy.sh \
                          "$DOCKERHUB_USR/gp-client:latest" \
                          "$DOCKERHUB_USR/gp-server:latest" \
                          "$BACKEND_ENV_FILE"
                    '''
                }
            }
        }
    }

    post {
        always {
            sh 'docker logout || true'
        }
    }
}
