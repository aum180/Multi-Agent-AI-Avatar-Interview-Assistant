import semantic_kernel as sk
from semantic_kernel.agents import ChatCompletionAgent
from semantic_kernel.connectors.ai.open_ai import OpenAIChatCompletion
from semantic_kernel.connectors.ai.function_choice_behavior import FunctionChoiceBehavior
from semantic_kernel.contents.chat_history import ChatHistory
from semantic_kernel.contents.chat_message_content import ChatMessageContent
from semantic_kernel.contents.utils.author_role import AuthorRole
from semantic_kernel.functions.kernel_arguments import KernelArguments
from datetime import datetime
from app.core.config import settings
from app.db.repositories.question_repository import QuestionRepository
from app.db.repositories.resume_repository import ResumeRepository
from app.db.repositories.talent_repository import TalentRepository
from openai import AsyncOpenAI
import re


custom_client = AsyncOpenAI(
    api_key=settings.PERPLEXITY_API_KEY,
    base_url=settings.PERPLEXITY_ENDPOINT
)

class InterviewQuestionAgent:
    def __init__(self):
        # Initialize Semantic Kernel
        self.kernel = sk.Kernel()
        
        # Setting up Azure OpenAI services
        service_id = "question_generator"
        self.kernel.add_service(
            OpenAIChatCompletion(
                service_id=service_id,
                ai_model_id=settings.PERPLEXITY_DEPLOYMENT,
                api_key=settings.PERPLEXITY_API_KEY,
                async_client=custom_client
            )
        )
        
        # Setting up function autorun
        settings_obj = self.kernel.get_prompt_execution_settings_from_service_id(service_id=service_id)
        settings_obj.function_choice_behavior = FunctionChoiceBehavior.Auto()
        
        # Create a ChatCompletionAgent
        self.agent = ChatCompletionAgent(
            kernel=self.kernel,
            name="InterviewQuestionAgent",
            instructions="""
            You're an interview question expert. Your job is to analyze the applicant's resume and the company's ideal candidate profile to develop appropriate interview questions.
            
            Create questions based on the following criteria:
            1. Questions tailored to the applicant's experience and skills
            2. Questions that reflect the company's talent profile and job requirements
            3. Questions to assess the suitability of the applicant
            4. Questions that can help determine the applicant's problem-solving skills and thought processes.
            5. Some questions are technical, while others are situational/behavioral.
            
            Note:
            - Be sure to create approximately 15 questions.
            - Print only the questions and avoid unnecessary explanations.
            - Maintain the numbering format (1., 2., 3., etc.).

            Create fifteen questions. Each question should be clear and specific.
            When creating a response, never provide a description for the response and create around fifteen questions! Example:
            1. What was the biggest technical challenge you encountered when implementing real-time communication using WebRTC in your previous projects, and how did you solve it?
            2. When you discover a bug in a complex JavaScript codebase, describe your debugging process for identifying and resolving the issue.
            3. Please describe a situation where there was a technical disagreement within your team, and explain how you reached a consensus and successfully completed the project. 
            
            The following example is for reference only; the format and tone of the question are taken into account. The content of the example is not.
            """,
            arguments=KernelArguments(settings=settings_obj)
        )
        
        # Repository initialization
        self.question_repository = QuestionRepository()
        self.resume_repository = ResumeRepository()
        self.talent_repository = TalentRepository()
    
    async def generate_questions(self, user_id, company_id):
        try:
            # Import resume data
            resume_data = await self.resume_repository.get_resume_by_user_id(user_id)
            
            # Import talent data
            talent_data = await self.talent_repository.get_talent_ideal_by_company(company_id)
            
            # Create chat history
            history = ChatHistory()
            
            
            # Add user message
            history.add_message(
                ChatMessageContent(
                    role=AuthorRole.USER, 
                    content=f"""
                    ## resume information
                    {resume_data['resumeContent']['resumeContent']}
                    
                    ## Company Talent and Job Information
                    {talent_data['talentIdeal']}
                    """
                )
            )
            
            # Response Generability
            response_text = ""
            async for response in self.agent.invoke(messages=history):
                response_text += str(response.content)
            
            # Parsing the question (extracting 15 questions from the response)
            questions = self._parse_questions(response_text)
            
            # Save results to database
            question_data = {
                "userId": user_id,
                "companyId": company_id,
                "questions": questions,
                "createdAt": str(datetime.utcnow())
            }
            
            await self.question_repository.create_questions(question_data)
            
            return questions
        except Exception as e:
            print(f"Interview Question Generation Agent Error: {str(e)}")
            raise
    
    def _parse_questions(self, response):
        # "Extract numbered questions (12–15)."
        pattern = re.compile(r'^\s*\d+\.\s*(.+)', re.MULTILINE)
        questions = [match.group(1).strip() for match in pattern.finditer(response)]

        if not questions:
            lines = response.split('\n')
            for line in lines:
                line = line.strip()
                if line and (line.endswith('?') or 'question' in line):
                    cleaned_line = re.sub(r'^\d+\.?\s*', '', line)
                    questions.append(cleaned_line)
        return questions[:15]
