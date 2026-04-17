#!/bin/bash
awslocal s3 mb s3://cloudvault-bucket
awslocal s3 mb s3://cloudvault-thumbnails
awslocal s3 mb s3://cloudvault-quarantine
echo "S3 buckets created."
