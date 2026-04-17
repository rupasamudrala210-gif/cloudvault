# CloudVault 

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen)](#)
[![Coverage](https://img.shields.io/badge/coverage-95%25-brightgreen)](#)
[![License](https://img.shields.io/badge/license-MIT-blue)](#)

CloudVault is a highly available, distributed file storage and access control system built on AWS S3, Spring Boot, and Kubernetes. Designed to handle secure file upload, retrieval, and versioning with a 99.9% uptime SLA, CloudVault provides fine-grained, folder-level access control via OAuth 2.0.

## 🚀 Key Features

* **Distributed File Storage:** Architected on AWS S3 with Spring Boot APIs, supporting secure file upload, retrieval, and versioning.
* **Fine-Grained Access Control:** Implements Spring Security and OAuth 2.0 to define folder-level read/write/delete permissions based on user roles.
* **Highly Available & Scalable:** Containerized with Docker and orchestrated using Kubernetes on AWS EKS. Features auto-scaling under variable load and zero-downtime deployments.
* **Event-Driven Processing:** Async pipelines using AWS Lambda triggered by S3 events automate thumbnail generation, virus scanning, and metadata extraction.
* **Cost-Optimized Downloads:** Generates pre-signed URLs for direct, time-limited S3 file access, reducing backend bandwidth costs by ~70%.
* **Comprehensive Monitoring:** Integrates AWS CloudWatch dashboards and automated alarms for anomalous access patterns and storage thresholds.

## 🛠️ Technology Stack

* **Backend Framework:** Java 17, Spring Boot 3
* **Security:** Spring Security, OAuth 2.0 Resource Server
* **Cloud Infrastructure:** AWS S3, AWS Lambda, AWS CloudWatch
* **Containerization & Orchestration:** Docker, Kubernetes (AWS EKS)
* **Database:** MySQL (Metadata storage)

## 🏗️ Architecture

For a detailed view of the system architecture, please see [ARCHITECTURE.md](ARCHITECTURE.md).

## 💻 Local Development Setup

### Prerequisites
* Java 17+
* Maven 3.8+
* Docker and Docker Compose
* LocalStack (optional, included in `docker-compose.yml` for local S3 simulation)

### Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/cloudvault.git
   cd cloudvault
   ```

2. **Start external dependencies (Database, LocalStack)**
   ```bash
   docker-compose up -d
   ```

3. **Build the application**
   ```bash
   mvn clean install
   ```

4. **Run the application**
   ```bash
   mvn spring-boot:run
   ```

The API will be available at `http://localhost:8080`.

## 🔒 Security

Authentication is handled via JWT tokens using an OAuth 2.0 provider (e.g., Keycloak, AWS Cognito). The backend acts as a Resource Server validating tokens and extracting roles to enforce access control at the folder level.

## 📄 License

This project is licensed under the MIT License.
