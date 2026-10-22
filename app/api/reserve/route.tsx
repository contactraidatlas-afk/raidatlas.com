import { randomUUID } from "crypto"
import { type NextRequest, NextResponse } from "next/server"
import nodemailer from "nodemailer"
import { escapeHtml, escapeHtmlMultiline, safeActivitySlug } from "@/lib/html-escape"
import { CONTACT, SITE_URL } from "@/lib/site"

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      firstName,
      lastName,
      email,
      phone,
      activityTitle,
      activitySlug,
      activityDuration,
      activityPrice,
      date,
      people,
      message,
      city,
    } = body

    const name = `${firstName || ""} ${lastName || ""}`.trim()
    const numberOfPeople = people

    if (!name || !email || !phone || !activityTitle || !date) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const requestId = randomUUID()
    const siteUrl = SITE_URL.replace(/\/$/, "")
    const slug = safeActivitySlug(activitySlug)
    const activityHref = slug ? `${siteUrl}/activities/${slug}` : siteUrl
    const safeTitle = escapeHtml(activityTitle)
    const safeName = escapeHtml(name)
    const safeEmail = escapeHtml(email)
    const safePhone = escapeHtml(phone)
    const safeDuration = escapeHtml(activityDuration)
    const safePrice = escapeHtml(activityPrice)
    const safeDate = escapeHtml(date)
    const safePeople = escapeHtml(numberOfPeople)
    const safeCity = escapeHtml(city)
    const safeMessage = escapeHtmlMultiline(message)
    const safeRequestId = escapeHtml(requestId)
    const activityHtml = slug
      ? `<a href="${escapeHtml(activityHref)}">${safeTitle}</a>`
      : safeTitle

    const companyEmailContent = `
      <h2>New Reservation Request - Raid Atlas</h2>
      <div style="font-family: Arial, sans-serif; max-width: 600px;">
        <h3>Customer Details:</h3>
        <ul>
          <li><strong>Name:</strong> ${safeName}</li>
          <li><strong>Email:</strong> ${safeEmail}</li>
          <li><strong>Phone:</strong> ${safePhone}</li>
        </ul>
        
        <h3>Reservation Details:</h3>
        <ul>
          <li><strong>Activity:</strong> ${activityHtml}</li>
          ${activityDuration ? `<li><strong>Duration:</strong> ${safeDuration}</li>` : ""}
          ${activityPrice ? `<li><strong>Price:</strong> ${safePrice}</li>` : ""}
          <li><strong>Date:</strong> ${safeDate}</li>
          <li><strong>Number of People:</strong> ${safePeople}</li>
          <li><strong>Request ID:</strong> ${safeRequestId}</li>
        </ul>
        
        ${message ? `<h3>Additional Message:</h3><p>${safeMessage}</p>` : ""}
        
        <hr>
        <p><em>This is an inquiry submitted through the Raid Atlas website. It is not a confirmed booking.</em></p>
      </div>
    `

    const customerEmailContent = `
      <h2>Reservation Request Received - Raid Atlas</h2>
      <div style="font-family: Arial, sans-serif; max-width: 600px;">
        <p>Dear ${safeName},</p>
        
        <p>Thank you for your reservation request. We have received your inquiry and will contact you shortly to confirm availability. This email is not a confirmed booking.</p>
        
        <h3>Your Request Details:</h3>
        <ul>
          <li><strong>Activity:</strong> ${activityHtml}</li>
          ${activityDuration ? `<li><strong>Duration:</strong> ${safeDuration}</li>` : ""}
          <li><strong>Date:</strong> ${safeDate}</li>
          <li><strong>Number of People:</strong> ${safePeople}</li>
          <li><strong>Request ID:</strong> ${safeRequestId}</li>
        </ul>
        
        <p>We will contact you at <strong>${safePhone}</strong>${city ? ` (City: ${safeCity})` : ""} or reply to this email within 24 hours to confirm availability and provide additional details.</p>
        
        <p>If you have any immediate questions, feel free to contact us:</p>
        <ul>
          <li>Phone: ${CONTACT.phoneDisplay}</li>
          <li>WhatsApp: ${CONTACT.phoneDisplay}</li>
        </ul>
        
        <p>We look forward to providing you with an unforgettable desert adventure!</p>
        
        <p>Best regards,<br>
        The Raid Atlas Team</p>
      </div>
    `

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: `New Reservation Request: ${String(activityTitle).replace(/[\r\n]+/g, " ")} - ${name.replace(/[\r\n]+/g, " ")}`,
      html: companyEmailContent,
    })

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Reservation Request Received - Raid Atlas",
      html: customerEmailContent,
    })

    return NextResponse.json(
      {
        message: "Votre demande a bien été envoyée. Nous vous recontacterons pour confirmer.",
        requestId,
        status: "inquiry_received",
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("Email sending error:", error)
    return NextResponse.json(
      { error: "Failed to send reservation. Please try again or contact us directly." },
      { status: 500 },
    )
  }
}
