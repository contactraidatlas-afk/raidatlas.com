"use client"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { CONTACT } from "@/lib/site"

type ActivityFaqSource = {
  title: string
  duration: string
  type?: string
  difficulty?: string
  nights?: string
  startLocation?: string
  included: string[]
  notIncluded: string[]
  practicalInfo: string[]
}

function buildFaqs(activity: ActivityFaqSource) {
  const vehicle = (activity.type || "véhicule").toLowerCase()
  const included = activity.included.filter(Boolean)
  const practical = activity.practicalInfo.filter(Boolean)
  const transfer = included.find((item) => /transfert/i.test(item))
  const startNote = practical.find((item) => /démarre à/i.test(item))
  const faqs = [
    {
      question: `Faut-il déjà savoir conduire un ${vehicle} ?`,
      answer: activity.difficulty
        ? `Ce circuit est présenté comme ${activity.difficulty.toLowerCase()}. Un briefing et une prise en main sont prévus avant le départ. Les détails pratiques indiqués sur cette page précisent le niveau attendu.`
        : "Un briefing et une prise en main sont prévus avant le départ. Le niveau indiqué sur cette page vous aide à choisir le circuit adapté.",
    },
    {
      question: "Que comprend le tarif ?",
      answer: included.length
        ? `Selon le programme : ${included.join(" ; ")}`
        : "Les éléments inclus sont listés sur cette page. Le tarif est communiqué sur demande.",
    },
    {
      question: "D’où part le raid ?",
      answer: startNote
        ? startNote
        : transfer
          ? `${transfer} Le départ du circuit est prévu depuis ${activity.startLocation || "Marrakech"}.`
          : `Le circuit est organisé au départ de ${activity.startLocation || "Marrakech"}. Les modalités de prise en charge sont précisées à la réservation.`,
    },
    {
      question: "Quelle est la durée du circuit ?",
      answer: activity.nights && activity.nights !== "0"
        ? `${activity.title} dure ${activity.duration}, avec ${activity.nights}.`
        : `${activity.title} dure ${activity.duration}.`,
    },
    {
      question: "Comment réserver ?",
      answer: `Utilisez le formulaire de cette page, WhatsApp (${CONTACT.phoneDisplay}) ou l’email ${CONTACT.email}. Un membre de l’équipe confirme les disponibilités et le tarif.`,
    },
  ]

  if (practical.length) {
    faqs.push({
      question: "Quelles informations pratiques faut-il connaître ?",
      answer: practical.join(" "),
    })
  }

  if (activity.notIncluded.length) {
    faqs.push({
      question: "Qu’est-ce qui n’est pas inclus ?",
      answer: activity.notIncluded.join(" "),
    })
  }

  return faqs
}

export function buildActivityFaqs(activity: ActivityFaqSource) {
  return buildFaqs(activity)
}

export function ActivityFAQ({ activity }: { activity: ActivityFaqSource }) {
  const faqs = buildFaqs(activity)

  return (
    <section>
      <h2 className="text-2xl font-semibold mb-6">Questions fréquentes</h2>
      <Accordion type="single" collapsible className="w-full">
        {faqs.map((faq, index) => (
          <AccordionItem key={index} value={`item-${index}`}>
            <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{faq.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}
