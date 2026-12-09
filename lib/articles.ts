export type ArticleSection = { heading: string; text: string };
export type Article = {
  id: string; title: string; subtitle: string; category: string; categorySlug: string;
  author: string; date: string; readTime: number; image: string; featured?: boolean;
  trending?: boolean; popular?: boolean; introduction: string; sections: ArticleSection[];
  references: string[];
};

const image = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=82`;

export const categories = [
  ["Science & Technology","science-technology"],["Artificial Intelligence","artificial-intelligence"],["Environment & Climate","environment-climate"],["Psychology","psychology"],["Philosophy","philosophy"],["History & Civilization","history-civilization"],["Economics & Finance","economics-finance"],["Politics & International Relations","politics-international-relations"],["Education & Research","education-research"],["Medicine & Human Biology","medicine-human-biology"],["Space & Astronomy","space-astronomy"],["Mathematics","mathematics"],["Physics","physics"],["Chemistry","chemistry"],["Biology","biology"],["Sociology","sociology"],["Literature & Culture","literature-culture"],["Geography","geography"],["Engineering","engineering"],["Business & Innovation","business-innovation"],["Digital Society","digital-society"],["Media & Communication","media-communication"],["Linguistics","linguistics"],["Modern World Issues","modern-world-issues"]
] as const;

const make = (id:string,title:string,subtitle:string,category:string,categorySlug:string,author:string,date:string,imageId:string,featured=false,popular=false,trending=false): Article => ({
  id,title,subtitle,category,categorySlug,author,date,readTime:7,image:image(imageId),featured,popular,trending,
  introduction: `${title} is an essential subject for understanding how knowledge, society, and technology develop. This guide introduces the central ideas, recent evidence, and practical questions that make the topic worth examining carefully.`,
  sections:[
    {heading:"Why this matters",text:"Modern education is strongest when readers move beyond memorizing isolated facts. The topic reveals relationships between evidence, institutions, lived experience, and the choices people make. It also helps students identify assumptions and evaluate claims with greater independence."},
    {heading:"A clearer framework",text:"Experts commonly approach this field through three lenses: observable evidence, historical context, and human consequences. Together, these lenses prevent a complex issue from being reduced to a slogan. They also help researchers distinguish established findings from interpretations that remain open to debate."},
    {heading:"What the evidence suggests",text:"Current research emphasizes systems rather than single causes. Technological change, policy, culture, and individual behavior interact, and outcomes vary across communities. Readers should therefore look for methods, sample sizes, uncertainty, and consensus instead of relying on dramatic headlines alone."},
    {heading:"Questions for lifelong learners",text:"How has this field changed over time? What remains disputed? Who is affected, and whose perspective is missing? Answering these questions creates a durable understanding that can be applied beyond the classroom."}
  ],
  references:["National Academies of Sciences, Engineering, and Medicine — consensus and policy reports","UNESCO — Education and knowledge resources","Peer-reviewed journal literature cited by topic-specific researchers"]
});

export const articles: Article[] = [
 make("ai-creative-partner","When AI Becomes a Creative Partner","How human judgment and generative systems can work together.","Artificial Intelligence","artificial-intelligence","Dr. Elena Marković","December 8, 2026","photo-1677442136019-21780ecad995",true,true,true),
 make("living-planet","The Living Planet in a Changing Climate","What resilient ecosystems can teach us about adaptation.","Environment & Climate","environment-climate","Prof. Maya Chen","December 7, 2026","photo-1470770841072-f978cf4d019e",true,false,true),
 make("human-memory","How the Mind Stores a Life","An accessible look at memory, reconstruction, and attention.","Psychology","psychology","Amir Haddad","December 5, 2026","photo-1500530855697-b586d89ba3ee",false,true,true),
 make("knowledge-trust","The Architecture of Trust in the Age of Algorithms","How societies decide what evidence deserves belief.","Digital Society","digital-society","Sara Novak","December 4, 2026","photo-1451187580459-43490279c0fa",true,true,false),
 make("quantum-computing","Quantum Computing Beyond the Hype","A practical explanation of where quantum systems may matter.","Science & Technology","science-technology","Leon Rao","December 2, 2026","photo-1635070041078-e363dbe005cb",false,true,false),
 make("ancient-cities","The Civilizations Built on Shared Knowledge","What ancient cities reveal about learning, trade, and culture.","History & Civilization","history-civilization","Dr. Imani Reyes","November 28, 2026","photo-1539650116574-75c0c6d73f6e",false,false,true),
 make("philosophy-attention","The Ethics of Attention","How technology reshapes what we choose to notice.","Philosophy","philosophy","Noah Laurent","November 27, 2026","photo-1517976487492-5750f3195933",false,false,false),
 make("economic-resilience","Economies Built for Resilience","Beyond efficiency: designing communities that absorb shocks.","Economics & Finance","economics-finance","Priya Raman","November 24, 2026","photo-1526304640581-d334cdbbf45e",false,true,false),
 make("international-cooperation","Why International Cooperation Is Hard","The institutions and incentives behind global agreements.","Politics & International Relations","politics-international-relations","Daniel Okafor","November 22, 2026","photo-1529107386315-e1a2ed48a620",false,false,true),
 make("learning-science","Learning Is a Design Problem","How retrieval, feedback, and practice improve durable knowledge.","Education & Research","education-research","Dr. Lina Petrov","November 19, 2026","photo-1523580846011-d3a5bc25702b",true,false,true),
 make("human-microbiome","The Human Microbiome","A guide to the ecosystems living within our bodies.","Medicine & Human Biology","medicine-human-biology","Dr. Sofia Kim","November 16, 2026","photo-1538108149393-fbbd81895907",false,true,false),
 make("exoplanets","Reading the Atmospheres of Other Worlds","How astronomers search exoplanets for chemical evidence.","Space & Astronomy","space-astronomy","Mateo Silva","November 14, 2026","photo-1446776811953-b23d57bd21aa",true,true,true),
 make("beautiful-proof","The Beautiful Logic of Proof","Why mathematical proof remains a powerful form of explanation.","Mathematics","mathematics","Ada Morrison","November 12, 2026","photo-1509228468518-180dd4864904",false,false,false),
 make("quantum-world","The Quantum World Made Legible","Superposition, uncertainty, and the limits of intuition.","Physics","physics","Dr. Felix Weber","November 9, 2026","photo-1532187643603-ba119ca4109e",false,true,false),
 make("green-chemistry","Chemistry for a Circular Future","Can molecules help industries reduce waste and emissions?","Chemistry","chemistry","Nadia Flores","November 7, 2026","photo-1532635211-8ec15f2ce05c",false,false,true),
 make("biodiversity-language","Biodiversity Speaks in Patterns","How genetic and ecological diversity sustain life.","Biology","biology","Jun Park","November 5, 2026","photo-1535338454770-8be927b5a00b",false,true,false),
 make("urban-community","The Social Life of Cities","Why density, public space, and belonging shape communities.","Sociology","sociology","Leila Hassan","November 2, 2026","photo-1477959858617-67f85cf4f1df",false,false,true),
 make("story-culture","How Stories Carry Culture","Literature as memory, disagreement, and shared imagination.","Literature & Culture","literature-culture","Mara Williams","October 30, 2026","photo-1495446815901-a7297e633e8d",false,true,false),
 make("maps-power","Maps, Data, and the View from Above","How geographic representations shape decisions.","Geography","geography","Owen Mensah","October 27, 2026","photo-1524661135-423995f22d0b",false,false,true),
 make("engineering-trust","Engineering Systems People Can Trust","Safety, accountability, and the hidden work of infrastructure.","Engineering","engineering","Aisha Grant","October 24, 2026","photo-1504917595217-d4dc5ebe6122",false,true,false),
 make("innovation-organizations","Innovation Is a Team Capability","How organizations turn ideas into responsible action.","Business & Innovation","business-innovation","Theo Martin","October 21, 2026","photo-1556761175-b413da4baf72",false,false,false),
 make("media-literacy","The Media Literacy Challenge","Recognizing incentives, framing, and uncertainty online.","Media & Communication","media-communication","Zara Wilson","October 18, 2026","photo-1498050108023-c5249f4df085",false,true,true),
 make("language-evolution","Why Languages Keep Changing","History, identity, and human communication across generations.","Linguistics","linguistics","Dr. Henry Cole","October 15, 2026","photo-1456513080510-7bf3a84b82f8",false,false,false),
 make("global-futures","Designing a Better Modern Future","From climate action to care: practical priorities for 2030.","Modern World Issues","modern-world-issues","Council Editorial","October 12, 2026","photo-1521295121783-8a321d551ad2",true,false,true)
];
