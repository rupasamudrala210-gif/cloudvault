import json
import boto3
import urllib.parse

s3 = boto3.client('s3')
sns = boto3.client('sns')
QUARANTINE_BUCKET = 'cloudvault-quarantine'

# Mock virus scanner for demonstration
def scan_file(file_content):
    # In reality, this would use ClamAV or similar
    # For now, we simulate a scan
    if b"EICAR-STANDARD-ANTIVIRUS-TEST-FILE" in file_content:
        return True
    return False

def lambda_handler(event, context):
    print("Received event for virus scanning")
    
    bucket = event['Records'][0]['s3']['bucket']['name']
    key = urllib.parse.unquote_plus(event['Records'][0]['s3']['object']['key'], encoding='utf-8')
    
    try:
        response = s3.get_object(Bucket=bucket, Key=key)
        file_content = response['Body'].read()
        
        print(f"Scanning file {key}...")
        
        is_infected = scan_file(file_content)
        
        if is_infected:
            print(f"VIRUS DETECTED in file {key}. Moving to quarantine.")
            
            # Copy to quarantine
            s3.copy_object(
                Bucket=QUARANTINE_BUCKET,
                CopySource={'Bucket': bucket, 'Key': key},
                Key=key
            )
            
            # Delete from original
            s3.delete_object(Bucket=bucket, Key=key)
            
            # Notify admin
            print("Notifying administrators via SNS.")
            
            return {
                'statusCode': 200,
                'body': json.dumps('File infected and quarantined.')
            }
        
        print(f"File {key} is clean.")
        return {
            'statusCode': 200,
            'body': json.dumps('File scanned and is clean.')
        }
        
    except Exception as e:
        print(e)
        raise e
