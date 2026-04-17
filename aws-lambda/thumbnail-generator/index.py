import json
import boto3
import urllib.parse
from PIL import Image
import io
import os

s3 = boto3.client('s3')
TARGET_BUCKET = os.environ.get('THUMBNAIL_BUCKET', 'cloudvault-thumbnails')

def lambda_handler(event, context):
    print("Received event: " + json.dumps(event, indent=2))
    
    # Get the object from the event and show its content type
    bucket = event['Records'][0]['s3']['bucket']['name']
    key = urllib.parse.unquote_plus(event['Records'][0]['s3']['object']['key'], encoding='utf-8')
    
    try:
        response = s3.get_object(Bucket=bucket, Key=key)
        content_type = response['ContentType']
        
        if not content_type.startswith('image/'):
            print(f"File {key} is not an image. Skipping.")
            return
            
        print(f"Generating thumbnail for {key}")
        
        # Read image
        image_content = response['Body'].read()
        img = Image.open(io.BytesIO(image_content))
        
        # Resize
        img.thumbnail((200, 200))
        
        # Save to buffer
        buffer = io.BytesIO()
        img.save(buffer, 'JPEG')
        buffer.seek(0)
        
        # Upload thumbnail
        thumbnail_key = f"thumb-{key}"
        s3.put_object(
            Bucket=TARGET_BUCKET,
            Key=thumbnail_key,
            Body=buffer,
            ContentType='image/jpeg'
        )
        print(f"Successfully generated thumbnail {thumbnail_key}")
        return {
            'statusCode': 200,
            'body': json.dumps('Thumbnail generated successfully!')
        }
    except Exception as e:
        print(f"Error getting object {key} from bucket {bucket}. Event: {event}")
        print(e)
        raise e
