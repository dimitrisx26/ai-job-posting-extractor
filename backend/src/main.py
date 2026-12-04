from fastapi import FastAPI
from pydantic import BaseModel, ConfigDict, Field

app = FastAPI()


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
