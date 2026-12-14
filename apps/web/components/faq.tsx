import { faqs } from "@workspace/constants/faq";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@workspace/ui/components/accordion";
import { FaqAi } from "./faq-ai";

export default function Faq() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <section id="faq" className="mx-auto w-full max-w-5xl px-5 py-16 text-black md:px-10 md:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="mx-auto grid max-w-3xl gap-8">
        <div className="text-center">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            A few things you might be wondering
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-muted-foreground text-balance md:text-lg">
            Learn how Penna helps you create, publish, and grow your newsletter. Need another answer? Ask Penna AI.
          </p>
        </div>
        <div>
          {faqs.map((faq, idx) => (
            <Accordion key={faq.question} type="single" collapsible>
              <AccordionItem value={`item-${idx}`} className="border-0">
                <AccordionTrigger className="text-left text-sm font-medium hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-6 text-black/65">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          ))}
          <Accordion type="single" collapsible>
            <AccordionItem value="ai-faq" className="border-0">
              <FaqAi />
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </section>
  );
}
