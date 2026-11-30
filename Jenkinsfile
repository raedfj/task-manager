// CI/CD pipeline for the Task Manager application.
//
// Jenkins prerequisites (see README.md, section "CI/CD with Jenkins"):
//   - Tools:       Maven installation named "maven-3.9" (Manage Jenkins > Tools)
//   - Agent:       JDK 21, Node.js 24 and Docker available to the "jenkins" user
//   - Credentials: "dockerhub-credentials" (Username + Docker Hub access token)

pipeline {
    agent any

    tools {
        maven 'maven-3.9'
    }

    environment {
        // Docker Hub account that owns the published images
        DOCKERHUB_USER = 'raedfj'
        BACKEND_IMAGE  = "${DOCKERHUB_USER}/task-manager-backend"
        FRONTEND_IMAGE = "${DOCKERHUB_USER}/task-manager-frontend"
        // Every build produces a unique, traceable tag
        IMAGE_TAG      = "${env.BUILD_NUMBER}"
        // Prevents the Angular CLI from waiting for an analytics prompt
        NG_CLI_ANALYTICS = 'false'
    }

    triggers {
        // Fallback trigger: check the repository every 2 minutes.
        // When a GitHub webhook is configured, builds start immediately on push.
        pollSCM('H/2 * * * *')
    }

    options {
        timestamps()
        timeout(time: 30, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '10'))
        disableConcurrentBuilds()
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Backend - Build & Unit tests') {
            steps {
                dir('backend') {
                    sh 'mvn -B clean verify'
                }
            }
            post {
                always {
                    junit 'backend/target/surefire-reports/*.xml'
                }
                success {
                    archiveArtifacts artifacts: 'backend/target/task-manager-*.jar', fingerprint: true
                }
            }
        }

        stage('Frontend - Unit tests') {
            steps {
                dir('frontend') {
                    sh 'npm ci'
                    sh 'npx ng test --watch=false'
                }
            }
        }

        stage('Docker - Build images') {
            steps {
                sh "docker build -t ${BACKEND_IMAGE}:${IMAGE_TAG} -t ${BACKEND_IMAGE}:latest ./backend"
                sh "docker build -t ${FRONTEND_IMAGE}:${IMAGE_TAG} -t ${FRONTEND_IMAGE}:latest ./frontend"
            }
        }

        // Only reached when every previous stage succeeded
        stage('Docker - Push to Docker Hub') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub-credentials',
                                                  usernameVariable: 'DOCKER_USER',
                                                  passwordVariable: 'DOCKER_TOKEN')]) {
                    sh 'echo "$DOCKER_TOKEN" | docker login -u "$DOCKER_USER" --password-stdin'
                    sh "docker push ${BACKEND_IMAGE}:${IMAGE_TAG}"
                    sh "docker push ${BACKEND_IMAGE}:latest"
                    sh "docker push ${FRONTEND_IMAGE}:${IMAGE_TAG}"
                    sh "docker push ${FRONTEND_IMAGE}:latest"
                }
            }
            post {
                always {
                    sh 'docker logout'
                }
            }
        }
    }

    post {
        success {
            echo "Published ${BACKEND_IMAGE}:${IMAGE_TAG} and ${FRONTEND_IMAGE}:${IMAGE_TAG}"
        }
        failure {
            echo 'Pipeline failed - images were not published.'
        }
    }
}
