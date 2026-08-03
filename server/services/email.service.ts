import * as nodemailer from 'nodemailer';
import type { Order, User } from '@shared/schema';

interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
}

class EmailService {
  private transporter: nodemailer.Transporter | null = null;
  private fromEmail: string;

  constructor() {
    this.fromEmail = process.env.EMAIL_FROM || 'BeautyShop <noreply@beautyshop.com>';
    this.initializeTransporter();
  }

  private initializeTransporter() {
    const emailUser = process.env.EMAIL_USER;
    const emailPassword = process.env.EMAIL_PASSWORD;

    // TEMPORAIRE: Email désactivé sur Render (SMTP bloqué)
    // TODO: Migrer vers Resend ou SendGrid pour la production
    console.warn('⚠️  Email service DISABLED (SMTP blocked on Render). Use Resend/SendGrid for production.');
    this.transporter = null;
    return;

    /* Code original commenté - à réactiver avec Resend/SendGrid
    if (!emailUser || !emailPassword) {
      console.warn('⚠️  Email credentials not configured. Email features will be disabled.');
      return;
    }

    const config: EmailConfig = {
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT || '587'),
      secure: false, // true for 465, false for other ports
      auth: {
        user: emailUser,
        pass: emailPassword,
      },
    };

    this.transporter = nodemailer.createTransport(config);

    // Verify connection asynchronously (don't block app startup)
    setTimeout(() => {
      this.transporter?.verify((error) => {
        if (error) {
          console.error('❌ Email service error:', error);
          console.warn('⚠️  Email features will be disabled. App will continue running.');
          this.transporter = null;
        } else {
          console.log('✅ Email service ready');
        }
      });
    }, 5000); // Wait 5 seconds after app starts
    */
  }

  /**
   * Envoie un email de réinitialisation de mot de passe
   */
  async sendPasswordResetEmail(email: string, resetToken: string): Promise<boolean> {
    if (!this.transporter) {
      console.warn('Email service not available');
      return false;
    }

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const resetLink = `${frontendUrl}/reset-password/${resetToken}`;

    const mailOptions = {
      from: this.fromEmail,
      to: email,
      subject: 'Réinitialisation de votre mot de passe BeautyShop',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Réinitialisation de mot de passe</h2>
          <p>Bonjour,</p>
          <p>Vous avez demandé la réinitialisation de votre mot de passe BeautyShop.</p>
          <p>Cliquez sur le bouton ci-dessous pour définir un nouveau mot de passe :</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetLink}" 
               style="background-color: #000; color: #fff; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Réinitialiser mon mot de passe
            </a>
          </div>
          <p style="color: #666; font-size: 14px;">
            Ce lien expire dans 1 heure.
          </p>
          <p style="color: #666; font-size: 14px;">
            Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
          </p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
          <p style="color: #999; font-size: 12px;">
            Cordialement,<br>
            L'équipe BeautyShop
          </p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`✅ Password reset email sent to ${email}`);
      return true;
    } catch (error) {
      console.error('❌ Error sending password reset email:', error);
      return false;
    }
  }

  /**
   * Envoie un email de confirmation de commande
   */
  async sendOrderConfirmationEmail(order: Order, user: User): Promise<boolean> {
    if (!this.transporter) {
      console.warn('Email service not available');
      return false;
    }

    const mailOptions = {
      from: this.fromEmail,
      to: user.email,
      subject: `Confirmation de votre commande #${order.id.substring(0, 8)}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Merci pour votre commande !</h2>
          <p>Bonjour ${user.name},</p>
          <p>Nous avons bien reçu votre commande et nous vous en remercions.</p>
          
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Détails de la commande</h3>
            <p><strong>Numéro de commande :</strong> #${order.id.substring(0, 8)}</p>
            <p><strong>Montant total :</strong> ${order.totalAmount} CHF</p>
            <p><strong>Statut :</strong> ${this.getStatusLabel(order.status)}</p>
          </div>

          ${order.address ? `
          <div style="margin: 20px 0;">
            <h3>Adresse de livraison</h3>
            <p>
              ${order.firstName} ${order.lastName}<br>
              ${order.address}<br>
              ${order.city}, ${order.postalCode}
            </p>
          </div>
          ` : ''}

          <p>Vous recevrez un email dès l'expédition de votre colis.</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/my-orders" 
               style="background-color: #000; color: #fff; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Suivre ma commande
            </a>
          </div>

          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
          <p style="color: #999; font-size: 12px;">
            Cordialement,<br>
            L'équipe BeautyShop
          </p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`✅ Order confirmation email sent to ${user.email}`);
      return true;
    } catch (error) {
      console.error('❌ Error sending order confirmation email:', error);
      return false;
    }
  }

  /**
   * Envoie un email de changement de statut de commande
   */
  async sendOrderStatusEmail(order: Order, user: User, newStatus: string, trackingNumber?: string): Promise<boolean> {
    if (!this.transporter) {
      console.warn('Email service not available');
      return false;
    }

    const statusLabel = this.getStatusLabel(newStatus);
    const statusMessage = this.getStatusMessage(newStatus);

    const mailOptions = {
      from: this.fromEmail,
      to: user.email,
      subject: `Mise à jour de votre commande #${order.id.substring(0, 8)}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Mise à jour de votre commande</h2>
          <p>Bonjour ${user.name},</p>
          <p>Votre commande #${order.id.substring(0, 8)} a été mise à jour.</p>
          
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Nouveau statut</h3>
            <p style="font-size: 18px; color: #000;"><strong>${statusLabel}</strong></p>
            <p>${statusMessage}</p>
            ${trackingNumber ? `
              <p style="margin-top: 15px;">
                <strong>Numéro de suivi :</strong> ${trackingNumber}
              </p>
            ` : ''}
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/my-orders" 
               style="background-color: #000; color: #fff; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Voir ma commande
            </a>
          </div>

          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
          <p style="color: #999; font-size: 12px;">
            Cordialement,<br>
            L'équipe BeautyShop
          </p>
        </div>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`✅ Order status email sent to ${user.email}`);
      return true;
    } catch (error) {
      console.error('❌ Error sending order status email:', error);
      return false;
    }
  }

  private getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'PENDING': 'En attente',
      'CONFIRMED': 'Confirmée',
      'PROCESSING': 'En traitement',
      'SHIPPED': 'Expédiée',
      'DELIVERED': 'Livrée',
      'CANCELLED': 'Annulée',
    };
    return labels[status] || status;
  }

  private getStatusMessage(status: string): string {
    const messages: Record<string, string> = {
      'PENDING': 'Votre commande est en attente de confirmation.',
      'CONFIRMED': 'Votre commande a été confirmée et sera bientôt traitée.',
      'PROCESSING': 'Votre commande est en cours de préparation.',
      'SHIPPED': 'Votre colis a été expédié et est en route vers vous !',
      'DELIVERED': 'Votre colis a été livré. Nous espérons que vous apprécierez vos produits !',
      'CANCELLED': 'Votre commande a été annulée.',
    };
    return messages[status] || '';
  }
}

export const emailService = new EmailService();
