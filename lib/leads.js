// Consultas sobre book_leads. La regla "no enviar a bajas" vive AQUÍ, en la
// consulta, para que ningún código que envíe marketing pueda saltársela.
import crypto from 'node:crypto';
import { q, exec, isUniqueViolation } from './db.js';
import { CONSENT_TEXT, CONSENT_VERSION } from './consent.js';

function hashIp(ip) {
  if (!ip) return null;
  const salt = process.env.JWT_SECRET || 'salt';
  return crypto.createHash('sha256').update(ip + salt).digest('hex').slice(0, 16);
}

// Alta con prueba de consentimiento. El literal y la versión se sellan aquí.
export async function saveLead({ email, source, ip }) {
  try {
    await exec(
      `INSERT INTO book_leads (email, source, consent, consent_text, consent_version, ip_hash)
       VALUES (?, ?, 1, ?, ?, ?)`,
      [email, source, CONSENT_TEXT, CONSENT_VERSION, hashIp(ip)]
    );
  } catch (err) {
    if (!isUniqueViolation(err)) throw err;
    // Ya existe: reactiva (si estaba de baja) y actualiza la prueba.
    await exec(
      `UPDATE book_leads
       SET consent = 1, consent_text = ?, consent_version = ?, unsubscribed_at = NULL,
           source = COALESCE(source, ?), updated_at = CURRENT_TIMESTAMP
       WHERE email = ?`,
      [CONSENT_TEXT, CONSENT_VERSION, source, email]
    );
  }
}

// Leads a los que SÍ se puede enviar marketing: con consentimiento y sin baja.
export function mailableLeads() {
  return q(
    `SELECT id, email FROM book_leads
     WHERE consent = 1 AND unsubscribed_at IS NULL
     ORDER BY created_at ASC`
  );
}
