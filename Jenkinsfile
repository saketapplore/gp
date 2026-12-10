pipeline {
    agent any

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
    }
}
