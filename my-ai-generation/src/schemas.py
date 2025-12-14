from pydantic import BaseModel
from typing import List, Literal

class MediaGenerationQueueEvent(BaseModel):
    customer_id: str
    market_template_id: str
    generation_task_id: str
    type: Literal['image', 'video']
    url: str
    tags: List[str]