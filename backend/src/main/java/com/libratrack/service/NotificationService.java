package com.libratrack.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.*;
import org.springframework.stereotype.Service;
import java.time.LocalDate;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final JavaMailSender mailSender;

    public void sendDueReminderEmail(String toEmail, String name, String bookTitle, LocalDate dueDate) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper h = new MimeMessageHelper(msg, true, "UTF-8");
            h.setTo(toEmail);
            h.setSubject("📚 LibraTrack — Book Due Reminder");
            h.setText("""
                <html><body style="font-family:sans-serif;color:#1a1a2e">
                <div style="max-width:520px;margin:auto;border:1px solid #e5e5e5;border-radius:8px;padding:32px">
                  <h2 style="color:#e8a825">📚 LibraTrack</h2>
                  <p>Hi <strong>%s</strong>,</p>
                  <p>This is a reminder that <strong>"%s"</strong> is due on <strong>%s</strong>.</p>
                  <p>Please return it on time to avoid ₹5/day overdue fines (max ₹500).</p>
                  <p style="color:#888;font-size:12px">LibraTrack — Smart Library Management</p>
                </div></body></html>""".formatted(name, bookTitle, dueDate), true);
            mailSender.send(msg);
        } catch (MessagingException e) {
            log.error("Failed to send due reminder to {}: {}", toEmail, e.getMessage());
        }
    }

    public void sendReservationReadyEmail(String toEmail, String name, String bookTitle) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper h = new MimeMessageHelper(msg, true, "UTF-8");
            h.setTo(toEmail);
            h.setSubject("✅ LibraTrack — Book Available for Pickup");
            h.setText("""
                <html><body style="font-family:sans-serif">
                <div style="max-width:520px;margin:auto;padding:32px;border:1px solid #e5e5e5;border-radius:8px">
                  <h2 style="color:#5A9470">✅ Great news, %s!</h2>
                  <p><strong>"%s"</strong> is now available for pickup.</p>
                  <p>Please collect it within <strong>48 hours</strong> or your reservation will expire.</p>
                  <p style="color:#888;font-size:12px">LibraTrack — Smart Library Management</p>
                </div></body></html>""".formatted(name, bookTitle), true);
            mailSender.send(msg);
        } catch (MessagingException e) {
            log.error("Failed to send reservation email to {}: {}", toEmail, e.getMessage());
        }
    }
}
