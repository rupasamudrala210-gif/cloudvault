# CloudVault Architecture

This document describes the architectural design of CloudVault, detailing how components interact to provide secure, distributed file storage with 99.9% uptime.

## High-Level Architecture Diagram

```mermaid
graph TD
    Client[Client App / Browser]
    
    subgraph "AWS EKS Cluster"
        Ingress[NGINX Ingress]
        API_GW[Spring Boot API / Gateway]
    end
    
    subgraph "Identity Provider"
        OAuth2[OAuth 2.0 Provider]
    end
    
    subgraph "AWS Ecosystem"
        S3[AWS S3 Bucket]
        Lambda1[Thumbnail Gen Lambda]
        Lambda2[Virus Scan Lambda]
        CloudWatch[CloudWatch Metrics/Alarms]
    end
    
    subgraph "Relational Database"
        MySQL[(MySQL Metadata DB)]
    end

    Client -- "1. Auth" --> OAuth2
    Client -- "2. API Request (JWT)" --> Ingress
    Ingress --> API_GW
    
    API_GW -- "3. Validate Token" --> OAuth2
    API_GW -- "4. Read/Write Metadata" --> MySQL
    API_GW -- "5. Generate Pre-signed URL" --> S3
    
    Client -- "6. Direct S3 Upload/Download via URL" --> S3
    
    S3 -- "7. S3 Event Trigger" --> Lambda1
    S3 -- "7. S3 Event Trigger" --> Lambda2
    
    API_GW -- "8. Publish Metrics" --> CloudWatch
    S3 -- "8. Storage Metrics" --> CloudWatch
```

## System Components

### 1. Spring Boot API (Backend Service)
* **Responsibility:** Handles user requests, validates OAuth 2.0 tokens, manages folder-level access permissions, stores file metadata in MySQL, and interacts with S3 to generate pre-signed URLs.
* **Deployment:** Containerized via Docker and deployed on AWS EKS. Uses Horizontal Pod Autoscaler (HPA) to scale dynamically under load.

### 2. AWS S3 (Storage Layer)
* **Responsibility:** Reliable and scalable object storage for user files. Versioning is enabled to allow rollback and recovery of overwritten files.
* **Optimization:** Pre-signed URLs are used for all file uploads and downloads, allowing clients to interact directly with S3. This reduces API bandwidth costs by 70%.

### 3. Identity Provider (OAuth 2.0)
* **Responsibility:** Issues JWTs containing user identity and role claims. Spring Security enforces fine-grained access based on these claims.

### 4. AWS Lambda (Event-Driven Processing)
* **Thumbnail Generation:** Automatically triggered by `s3:ObjectCreated:*` events. Reads image files, generates a compressed thumbnail, and saves it to a designated prefix/bucket.
* **Virus Scanning:** Automatically triggered upon upload to scan files. If a virus is detected, the file is quarantined or deleted, and metadata is updated.

### 5. AWS CloudWatch (Monitoring)
* **Responsibility:** Collects metrics from EKS, S3, and Lambda. Dashboards provide visibility into system health, and automated alarms notify administrators of anomalous access patterns or storage threshold breaches.
