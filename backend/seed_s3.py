"""Upload the sample expenses.csv to your configured S3 bucket."""

import boto3
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()


def seed_s3() -> None:
    bucket_name = os.getenv("BUCKET_NAME")
    if not bucket_name:
        raise SystemExit("BUCKET_NAME not set in .env")

    s3_client = boto3.client(
        "s3",
        aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
        aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
        region_name=os.getenv("AWS_REGION", "us-east-1"),
    )

    csv_path = Path(__file__).parent.parent / "expenses.csv"
    if not csv_path.exists():
        raise SystemExit(f"Sample file not found: {csv_path}")

    with open(csv_path, "rb") as f:
        s3_client.put_object(
            Bucket=bucket_name,
            Key="expenses.csv",
            Body=f,
            ContentType="text/csv",
        )

    print(f"Uploaded expenses.csv -> s3://{bucket_name}/expenses.csv")


if __name__ == "__main__":
    seed_s3()
