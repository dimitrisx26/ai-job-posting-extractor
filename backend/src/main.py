import os

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from openai import (
    APIConnectionError,
    APIResponseValidationError,
    InternalServerError,
    OpenAI,
    RateLimitError,
)
from pydantic import BaseModel, ConfigDict, Field, ValidationError

load_dotenv()

app = FastAPI()
client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"), max_retries=0)


class ExtractJobPostingRequest(BaseModel):
    job_posting: str = Field(description="The job posting text to be processed")


class JobPosting(BaseModel):
    model_config = ConfigDict(extra="forbid")

    job_title: str | None = Field(
        default=None,
        description="The title of the job posting, or None if not specified",
    )
    company_name: str | None = Field(
        default=None,
        description="The name of the company offering the job, or None if not specified",
    )
    location: str | None = Field(
        default=None,
        description="The location of the job posting, or None if not specified",
    )
    employment_type: str | None = Field(
        default=None,
        description="The type of employment (e.g., full-time, part-time), or None if not specified",
    )
    salary: str | None = Field(
        default=None,
        description="The salary range for the job posting, or None if not specified",
    )


@app.get("/")
def read_root():
    return {"Hello": "World"}


job_posting_schema = JobPosting.model_json_schema()

examples = (
    "Example job posting: Acme is hiring a full-time Software Engineer in Athens.\n"
    'Example output: {"job_title": "Software Engineer", "company_name": "Acme", '
    '"location": "Athens", "employment_type": "full-time", "salary": null}\n\n'
    "Example job posting: Part-time Data Analyst, remote, $30–$40 per hour.\n"
    'Example output: {"job_title": "Data Analyst", "company_name": null, '
    '"location": "remote", "employment_type": "part-time", "salary": "$30–$40 per hour"}\n\n'
    "Example job posting: Join Bright Labs as a Product Designer.\n"
    'Example output: {"job_title": "Product Designer", "company_name": "Bright Labs", '
    '"location": null, "employment_type": null, "salary": null}\n\n'
)

instructions = (
    "Extract the following information from the job posting text:\n"
    "- Job Title\n"
    "- Company Name\n"
    "- Location\n"
    "- Employment Type\n"
    "- Salary\n\n"
    "If any of the above information is not present in the job posting, return null for that field.\n\n"
    f"{examples}\n"
    "Return the extracted information in JSON format matching the following schema:\n"
    f"{job_posting_schema}"
)


def get_response(request: ExtractJobPostingRequest):
    return client.responses.parse(
        model="gpt-4o-mini",
        instructions=instructions,
        input=request.job_posting,
        text_format=JobPosting,
    )


@app.post("/api/extract")
def extract_job_posting(request: ExtractJobPostingRequest) -> JobPosting:
    for attempt in range(2):
        try:
            response = get_response(request)

            if response.output_parsed is not None:
                return response.output_parsed
        except (
            APIConnectionError,
            RateLimitError,
            InternalServerError,
            APIResponseValidationError,
            ValidationError,
        ) as e:
            if attempt == 1:
                raise HTTPException(
                    status_code=422, detail="Extraction failed after one retry."
                ) from e

    raise HTTPException(
        status_code=422,
        detail="The model did not return a structured job posting after one retry.",
    )
