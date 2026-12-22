"""Envoie le site construit (dist/) sur l'hébergement, en FTP chiffré.

N'envoie que ce qui a changé, et ne supprime que des fichiers que ce script a lui-même envoyés avant.
Réglages, dans GitHub > Settings > Secrets and variables > Actions :
  secrets FTP_HOTE, FTP_UTILISATEUR, FTP_MOT_DE_PASSE ; variable FTP_DOSSIER (public_html par défaut).
"""
import ftplib, hashlib, io, json, os, pathlib, ssl, sys

SOURCE = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'dist')
LISTE = '.convex-site.json'


class FTPS(ftplib.FTP_TLS):
    """Réutilise la session chiffrée pour les fichiers : beaucoup d'hébergeurs l'exigent."""

    def ntransfercmd(self, cmd, rest=None):
        conn, taille = ftplib.FTP.ntransfercmd(self, cmd, rest)
        if self._prot_p:
            conn = self.context.wrap_socket(conn, server_hostname=self.host, session=self.sock.session)
        return conn, taille


def reglage(nom, defaut=None):
    valeur = os.environ.get(nom) or defaut
    if not valeur:
        sys.exit(f'Il manque le réglage {nom} dans GitHub.')
    return valeur


def main():
    fichiers = {p.relative_to(SOURCE).as_posix(): p for p in SOURCE.rglob('*') if p.is_file()}
    if 'index.html' not in fichiers:
        sys.exit('Site non construit : rien n\'est envoyé.')
    empreintes = {n: hashlib.sha256(p.read_bytes()).hexdigest() for n, p in fichiers.items()}

    contexte = ssl.create_default_context(cafile=os.environ.get('FTP_CERTIFICAT') or None)
    ftp = FTPS(context=contexte, timeout=60, encoding='utf-8')
    try:
        ftp.connect(reglage('FTP_HOTE'), int(os.environ.get('FTP_PORT') or 21))
        ftp.login(reglage('FTP_UTILISATEUR'), reglage('FTP_MOT_DE_PASSE'))
    except ssl.SSLCertVerificationError as e:
        sys.exit(f"Certificat refusé ({e.verify_message}). Mets dans FTP_HOTE le nom du serveur affiché dans cPanel, pas ftp.convex.ma.")
    except ftplib.error_perm:
        sys.exit('Identifiant ou mot de passe FTP refusé. Vérifie FTP_UTILISATEUR et FTP_MOT_DE_PASSE.')
    ftp.prot_p()
    ftp.cwd(reglage('FTP_DOSSIER', 'public_html'))

    tampon = io.BytesIO()
    try:
        ftp.retrbinary(f'RETR {LISTE}', tampon.write)
        avant = json.loads(tampon.getvalue())
    except (ftplib.error_perm, ValueError):
        avant = {}

    a_envoyer = [n for n in fichiers if avant.get(n) != empreintes[n]]
    a_envoyer.sort(key=lambda n: (n.endswith('.html'), n == 'index.html', n))  # les pages en dernier
    dossiers = set()
    for n in a_envoyer:
        morceaux = n.split('/')[:-1]
        for i in range(1, len(morceaux) + 1):
            d = '/'.join(morceaux[:i])
            if d not in dossiers:
                dossiers.add(d)
                try:
                    ftp.mkd(d)
                except ftplib.error_perm:
                    pass  # existe déjà
        with fichiers[n].open('rb') as f:
            ftp.storbinary(f'STOR {n}', f)
    supprimes = 0
    for n in set(avant) - set(fichiers):
        try:
            ftp.delete(n); supprimes += 1
        except ftplib.error_perm:
            pass
    ftp.storbinary(f'STOR {LISTE}', io.BytesIO(json.dumps(empreintes).encode()))
    ftp.quit()
    print(f'{len(a_envoyer)} fichier(s) envoyé(s), {supprimes} retiré(s), {len(fichiers) - len(a_envoyer)} inchangé(s).')


if __name__ == '__main__':
    main()
