export function generateForgotPasswordEmailTemplate(resetPasswordUrl) {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <title>Password Reset</title>
  </head>
  <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px;">
    
    <table width="100%" cellspacing="0" cellpadding="0">
      <tr>
        <td align="center">
          
          <table width="600px" style="background: #ffffff; padding: 30px; border-radius: 8px;">
            
            <tr>
              <td align="center">
                <h2 style="color: #333;">Education System Password Reset</h2>
              </td>
            </tr>

            <tr>
              <td>
                <p style="color: #555; font-size: 16px;">
                  You requested a password reset. Click the button below to reset your password.
                  This link will expire in <b>15 minutes</b>.
                </p>
              </td>
            </tr>

            <tr>
              <td align="center" style="padding: 20px;">
                <a href="${resetPasswordUrl}"
                   style="background-color: #007bff;
                          color: #ffffff;
                          padding: 12px 24px;
                          text-decoration: none;
                          border-radius: 5px;
                          font-size: 16px;">
                  Reset Password
                </a>
              </td>
            </tr>

            <tr>
              <td>
                <p style="color: #777; font-size: 14px;">
                  If you did not request this password reset, please ignore this email.
                </p>

                <p style="color: #777; font-size: 14px;">
                  Or copy and paste this URL into your browser:
                </p>

                <p style="word-break: break-all; color: #007bff;">
                  ${resetPasswordUrl}
                </p>
              </td>
            </tr>

            <tr>
              <td align="center" style="padding-top: 20px; font-size: 12px; color: #aaa;">
                © ${new Date().getFullYear()} Your App. All rights reserved.
              </td>
            </tr>

          </table>

        </td>
      </tr>
    </table>

  </body>
  </html>
  `;
}


/**
 * Request Accepted Email
 */
export function generateRequestAcceptedTemplate(supervisorName) {
  return `
    <div style="font-family: Arial; padding:20px; background:#fff; border:1px solid #ddd; border-radius:8px;">
      <h2 style="color:#10b981;">✅ Supervisor Request Accepted</h2>
      <p>Your supervisor request has been accepted by <strong>${supervisorName}</strong>.</p>
      <p>You can now start working on your project and upload files.</p>
    </div>
  `;
}

/**
 * Request Rejected Email
 */
export function generateRequestRejectedTemplate(supervisorName) {
  return `
    <div style="font-family: Arial; padding:20px; background:#fff; border:1px solid #ddd; border-radius:8px;">
      <h2 style="color:#ef4444;">❌ Supervisor Request Rejected</h2>
      <p>Your supervisor request has been rejected by <strong>${supervisorName}</strong>.</p>
      <p>You can try requesting another supervisor.</p>
    </div>
  `;
}
