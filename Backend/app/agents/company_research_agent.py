import semantic_kernel as sk
from semantic_kernel.agents import ChatCompletionAgent
from semantic_kernel.connectors.ai.open_ai import OpenAIChatCompletion
from semantic_kernel.connectors.ai.function_choice_behavior import FunctionChoiceBehavior
from semantic_kernel.contents.chat_history import ChatHistory
from semantic_kernel.contents.chat_message_content import ChatMessageContent
from semantic_kernel.contents.utils.author_role import AuthorRole
from semantic_kernel.functions.kernel_arguments import KernelArguments
from openai import AsyncOpenAI
from datetime import datetime
from app.core.config import settings
from app.db.repositories.talent_repository import TalentRepository


custom_client = AsyncOpenAI(
    api_key=settings.PERPLEXITY_API_KEY,
    base_url=settings.PERPLEXITY_ENDPOINT
)

class CompanyResearchAgent:
    def __init__(self):
        self.kernel = sk.Kernel()
        
        service_id = "company_research"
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
            name="CompanyResearchAgent",
            instructions="""
            You are a corporate research specialist. Your job is to research the talent profile and interview-related information for a given company and position.
            
            
            You must provide the following information:
            1. Company's core values ​​and culture
            2. Key skills and competencies required for the job
            3. The company's ideal talent and preferred talent characteristics
            4. Types of Questions Frequently Asked in Interviews
            5. The company's latest trends or projects
            
            Provide information in a structured and clear manner.
            
            company: {{$company_name}}
            job: {{$job_position}}
            current time: {{$now}}
            
            Please research the talent profile and interview information for the company and position above.
            """,
            arguments=KernelArguments(settings=settings_obj)
        )
        
        self.talent_repository = TalentRepository()
        
    async def research_company(self, company_name, job_position, user_id,validation_message=None):
        try:
            # Create chat history
            history = ChatHistory()
    
            history.add_message(
                ChatMessageContent(
                    role=AuthorRole.USER,
                    content=f"{company_name} of the company {job_position} Please tell me about the ideal candidate for the position and interview information.."
            
                )
            )

            # Setting arguments for agent calls
            arguments = KernelArguments(
                company_name=company_name,
                job_position=job_position,
                now=datetime.now().strftime("%Y-%m-%d %H:%M")
            )
            
            # Generate response
            response_text = ""
            async for response in self.agent.invoke(messages=history, arguments=arguments):
                response_text += str(response.content)

                
            # Save results to database
            talent_data = {
                "userId": user_id,
                "companyId": company_name.lower().replace(" ", "_"),
                "companyName": company_name,
                "jobPosition": job_position,
                "talentIdeal": response_text,
                "createdAt": str(datetime.utcnow())
            }
            
            await self.talent_repository.create_talent_ideal(talent_data)
            return response_text
            
        except Exception as e:
            print(f"Company Research Agent Error: {str(e)}")
            raise
