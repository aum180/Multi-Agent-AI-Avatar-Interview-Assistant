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
from app.db.repositories.evaluation_repository import EvaluationRepository
from app.db.repositories.resume_repository import ResumeRepository
from app.db.repositories.response_repository import ResponseRepository
from app.db.repositories.talent_repository import TalentRepository
from openai import AsyncOpenAI

custom_client = AsyncOpenAI(
    api_key=settings.PERPLEXITY_API_KEY,
    base_url=settings.PERPLEXITY_ENDPOINT
)

class EvaluationAgent:
    def __init__(self):
        # Semantic Kernel Initialization
        self.kernel = sk.Kernel()
        
        # Setting up Azure OpenAI services
        service_id = "evaluator"
        self.kernel.add_service(
            OpenAIChatCompletion(
                service_id=service_id,
                ai_model_id=settings.PERPLEXITY_DEPLOYMENT,
                api_key=settings.PERPLEXITY_API_KEY,
                async_client=custom_client 
            )
        )
        
        # Set up function autorun
        settings_obj = self.kernel.get_prompt_execution_settings_from_service_id(service_id=service_id)
        settings_obj.function_choice_behavior = FunctionChoiceBehavior.Auto()
        
        # Create a ChatCompletionAgent
        self.agent = ChatCompletionAgent(
            kernel=self.kernel,
            name="EvaluationAgent",
            instructions="""
            You are an interview assessment specialist. Your job is to analyze applicants' interview responses and provide a comprehensive evaluation.
            
            Please rate the following:
            1. Relevance of the response: Did you answer the question appropriately?
            2. Expertise: Does it demonstrate knowledge and understanding of the subject matter?
            3. Communication skills: Did you convey your thoughts clearly and effectively?
            4. Problem-solving skills: Did you think logically and come up with creative solutions?
            5. Company fit: How well does it align with the company's values ​​and culture?
            
            Be specific about your strengths and areas for improvement, and provide a comprehensive assessment and advice.
            """,
            arguments=KernelArguments(settings=settings_obj)
        )
        
        # Repository initialization
        self.evaluation_repository = EvaluationRepository()
        self.resume_repository = ResumeRepository()
        self.response_repository = ResponseRepository()
        self.talent_repository = TalentRepository()
    
    async def evaluate_interview(self, user_id, company_id):
        try:
            # Import resume data
            resume_data = await self.resume_repository.get_resume_by_user_id(user_id)
            
            # Import talent data
            talent_data = await self.talent_repository.get_talent_ideal_by_company(company_id)
            
            # Get response data
            responses_data = await self.response_repository.get_responses_by_user_id(user_id)
            
            # Create chat history
            history = ChatHistory()
            
            # Add system message
            history.add_message(
                ChatMessageContent(
                    role=AuthorRole.SYSTEM, 
                    content="Please comprehensively evaluate the applicant's interview responses and analyze their strengths and areas for improvement."
                )
            )
            
            # Add user message
            history.add_message(
                ChatMessageContent(
                    role=AuthorRole.USER, 
                    content=f"""
                    ## resume information
                    {resume_data['resumeContent']['resumeContent']}
                    
                    ## Company Talent and Job Information
                    {talent_data['talentIdeal']}
                    
                    ## Interview Questions and Answers
                    {responses_data['responses']}
                    
                    Based on the above information, please comprehensively evaluate the applicant's interview responses.
                    """
                )
            )
            
            # Generate response
            response_text = ""
            async for response in self.agent.invoke(messages=history):
                response_text += str(response.content)
            
            # Save results to database
            evaluation_data = {
                "userId": user_id,
                "companyId": company_id,
                "evaluation": response_text,
                "createdAt": str(datetime.utcnow())
            }
            
            await self.evaluation_repository.create_evaluation(evaluation_data)
            
            return response_text
        except Exception as e:
            print(f"Interview Evaluation Agent Error: {str(e)}")
            raise
    
    def _format_responses(self, responses_data):
        formatted = ""
        for i, response in enumerate(responses_data['responses']):
            formatted += f"question {i+1}: {response['question']}\n"
            formatted += f"response: {response['answer']}\n\n"
        return formatted
