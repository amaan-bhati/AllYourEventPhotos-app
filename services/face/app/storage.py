import boto3
from botocore.config import Config

from . import config

_client = boto3.client(
    "s3",
    endpoint_url=config.S3_ENDPOINT,
    region_name=config.S3_REGION,
    aws_access_key_id=config.S3_ACCESS_KEY_ID,
    aws_secret_access_key=config.S3_SECRET_ACCESS_KEY,
    config=Config(
        s3={"addressing_style": "path" if config.S3_FORCE_PATH_STYLE else "auto"},
        request_checksum_calculation="when_required",
        response_checksum_validation="when_required",
        connect_timeout=10,
        read_timeout=300,
        retries={"max_attempts": 5, "mode": "standard"},
    ),
)


def get(key: str) -> bytes:
    return _client.get_object(Bucket=config.S3_BUCKET, Key=key)["Body"].read()


def put(key: str, data: bytes, content_type: str) -> None:
    _client.put_object(Bucket=config.S3_BUCKET, Key=key, Body=data, ContentType=content_type)
