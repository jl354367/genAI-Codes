import boto3
import botocore.exceptions
import csv
import io
import os
from dotenv import load_dotenv

load_dotenv()


class S3Service:
    def __init__(self):
        self.bucket_name = os.getenv("BUCKET_NAME")
        self.csv_key = "expenses.csv"
        self.s3_client = boto3.client(
            "s3",
            aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
            aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
            region_name=os.getenv("AWS_REGION", "us-east-1"),
        )

    def _read_csv(self) -> list[dict]:
        try:
            response = self.s3_client.get_object(Bucket=self.bucket_name, Key=self.csv_key)
            content = response["Body"].read().decode("utf-8")
            reader = csv.DictReader(io.StringIO(content))
            return list(reader)
        except botocore.exceptions.ClientError as e:
            if e.response["Error"]["Code"] in ("NoSuchKey", "404"):
                return []
            raise

    def _write_csv(self, expenses: list[dict]) -> None:
        output = io.StringIO()
        fieldnames = ["date", "category", "description", "amount"]
        writer = csv.DictWriter(output, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(expenses)
        self.s3_client.put_object(
            Bucket=self.bucket_name,
            Key=self.csv_key,
            Body=output.getvalue().encode("utf-8"),
            ContentType="text/csv",
        )

    def get_expenses(self, month: str | None = None) -> list[dict]:
        expenses = self._read_csv()
        if month:
            expenses = [e for e in expenses if e["date"].startswith(month)]
        for e in expenses:
            e["amount"] = float(e["amount"])
        return expenses

    def get_summary(self, month: str | None = None) -> list[dict]:
        expenses = self.get_expenses(month)
        totals: dict[str, float] = {}
        for expense in expenses:
            cat = expense["category"]
            totals[cat] = totals.get(cat, 0.0) + expense["amount"]
        return [{"category": k, "total": round(v, 2)} for k, v in sorted(totals.items())]

    def add_expense(self, expense: dict) -> None:
        expenses = self._read_csv()
        expenses.append(expense)
        self._write_csv(expenses)
