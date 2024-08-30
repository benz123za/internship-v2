// pages/index.js
import React from 'react';

export default function Home() {
  return (
    <div>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.logo}>Logo</div>
        <nav style={styles.nav}>
          <a href="#">Home</a>
          <a href="#">Gallery</a>
          <a href="#">About</a>
          <a href="#">Contact</a>
        </nav>
        <button style={styles.loginButton}>Login/Sign Up</button>
      </header>

      {/* Banner */}
      <section style={styles.banner}>
        <h1>Express Yourself!</h1>
      </section>

      {/* Gallery */}
      <section style={styles.gallery}>
        <div style={styles.galleryGrid}>
          {[...Array(8)].map((_, index) => (
            <div key={index} style={styles.artwork}>
              <div style={styles.artThumbnail}>Art {index + 1}</div>
              <div style={styles.artDetails}>
                <p>Title {index + 1}</p>
                <p>by User {index + 1}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action */}
      <section style={styles.cta}>
        <button style={styles.ctaButton}>Post Your Art</button>
      </section>

      {/* Footer */}
      <footer style={styles.footer}>
        <a href="#">Privacy Policy</a> | <a href="#">Terms of Service</a>
        <div style={styles.socialIcons}>{/* Social media icons here */}</div>
      </footer>
    </div>
  );
}

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px',
    backgroundColor: '#f8f9fa',
  },
  logo: {
    fontSize: '24px',
    fontWeight: 'bold',
  },
  nav: {
    display: 'flex',
    gap: '20px',
  },
  loginButton: {
    padding: '10px 20px',
    backgroundColor: '#007bff',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
  },
  banner: {
    textAlign: 'center',
    padding: '100px 20px',
    backgroundColor: '#e9ecef',
  },
  gallery: {
    padding: '50px 20px',
    backgroundColor: '#fff',
  },
  galleryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '20px',
  },
  artwork: {
    border: '1px solid #dee2e6',
    borderRadius: '4px',
    padding: '10px',
    textAlign: 'center',
  },
  artThumbnail: {
    height: '150px',
    backgroundColor: '#ced4da',
    marginBottom: '10px',
  },
  artDetails: {
    fontSize: '14px',
  },
  cta: {
    textAlign: 'center',
    padding: '50px 20px',
    backgroundColor: '#e9ecef',
  },
  ctaButton: {
    padding: '15px 30px',
    backgroundColor: '#28a745',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    fontSize: '16px',
  },
  footer: {
    padding: '20px',
    backgroundColor: '#f8f9fa',
    textAlign: 'center',
  },
  socialIcons: {
    marginTop: '10px',
  },
};
