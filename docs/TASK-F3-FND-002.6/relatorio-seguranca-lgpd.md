
---

## 5. MAPEAMENTO DA CONFORMIDADE REGULAMENTAR

| Norma | Dispositivo | Implementação | Status |
|-------|-------------|---------------|:---:|
| **LGPD Art. 46** | Medidas de segurança | AES-256 GCM em repouso | ✅ |
| **LGPD Art. 18** | Direito ao esquecimento | Descarte pós-sincronização | ✅ |
| **Lei 5.534/68** | Sigilo estatístico | Criptografia de dados | ✅ |
| **NIST SP 800-38D** | GCM Mode | AES-256 GCM | ✅ |
| **NIST SP 800-132** | PBKDF2 | 600.000 iterações | ✅ |
| **NIST SP 800-57** | Key Management | Zeroização | ✅ |
| **OWASP** | Cryptographic Storage | AES-256 GCM | ✅ |

---

## 6. RECOMENDAÇÕES

### 6.1 Migração para Autenticação FIDO2 / WebAuthn

| Aspecto | Detalhamento |
|---------|--------------|
| **Oportunidade** | Eliminação completa de PINs textuais |
| **Benefício** | WCAG 3.3.8, maior segurança |
| **Referência** | W3C WebAuthn; FIDO Alliance |

### 6.2 Uso de Armazenamento Confiável de Hardware

| Aspecto | Detalhamento |
|---------|--------------|
| **Oportunidade** | Delegar guarda de chaves ao hardware |
| **Benefício** | Impossibilita ataques de dump de RAM |
| **Referência** | Android Keystore / iOS Secure Enclave |

### 6.3 Implantação de Certificados de Cliente PKI (mTLS)

| Aspecto | Detalhamento |
|---------|--------------|
| **Oportunidade** | Validar autenticidade de cada DMC |
| **Benefício** | Impede injeção fraudulenta |
| **Referência** | mTLS; RFC 8446 |

---

## 7. REFERÊNCIAS

### Legislação

1. BRASIL. **Lei nº 5.534, de 14 de novembro de 1968**. Dispõe sobre o sigilo das informações prestadas ao IBGE. Disponível em: <https://www.planalto.gov.br/ccivil_03/leis/l5534.htm>. Acesso em: 24 ago. 2026.

2. BRASIL. **Lei nº 13.709, de 14 de agosto de 2018 (LGPD)**. Brasília: Presidência da República, 2018. Disponível em: <https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm>. Acesso em: 24 ago. 2026.

### Padrões Técnicos

3. NIST. **NIST Special Publication 800-38D: Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM) and GMAC**. Gaithersburg: NIST, 2007. Disponível em: <https://csrc.nist.gov/publications/detail/sp/800-38d/final>. Acesso em: 24 ago. 2026.

4. NIST. **NIST Special Publication 800-132: Recommendation for Password-Based Key Derivation**. Gaithersburg: NIST, 2010. Disponível em: <https://csrc.nist.gov/publications/detail/sp/800-132/final>. Acesso em: 24 ago. 2026.

5. NIST. **NIST Special Publication 800-57: Recommendation for Key Management**. Gaithersburg: NIST, 2016. Disponível em: <https://csrc.nist.gov/publications/detail/sp/800-57-part-1/rev-5/final>. Acesso em: 24 ago. 2026.

### Referências Técnicas

6. IETF. **RFC 8446 — The Transport Layer Security (TLS) Protocol Version 1.3**. 2018. Disponível em: <https://datatracker.ietf.org/doc/html/rfc8446>. Acesso em: 24 ago. 2026.

7. OWASP. **Cryptographic Storage Cheat Sheet**. OWASP Foundation, 2026. Disponível em: <https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html>. Acesso em: 24 ago. 2026.

8. OWASP. **Password Storage Cheat Sheet**. OWASP Foundation, 2026. Disponível em: <https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html>. Acesso em: 24 ago. 2026.

9. PHC. **Password Hashing Competition — Argon2**. 2015. Disponível em: <https://www.password-hashing.net/>. Acesso em: 24 ago. 2026.

### Manuais do IBGE

10. IBGE. **Manual do Recenseador do Censo Demográfico 2022 (CD-1.09)**. Rio de Janeiro: IBGE, 2022. Disponível em: <https://biblioteca.ibge.gov.br/visualizacao/instrumentos_de_coleta/doc5723.pdf>. Acesso em: 24 ago. 2026.

11. IBGE. **Edital de Abertura — Processo Seletivo Simplificado**. Rio de Janeiro: IBGE, 2026.

### Padrões Internacionais

12. ISO/IEC. **ISO/IEC 19790:2025 — Security requirements for cryptographic modules**. Geneva: ISO, 2025.

---

**Versão:** 2.0 (Revisada)
**Data:** Agosto 2026
**Status:** ✅ Relatório validado com NIST SP 800-38D, NIST SP 800-132, LGPD Art. 46 e Art. 18, Lei nº 5.534/68, OWASP e RFC 8446