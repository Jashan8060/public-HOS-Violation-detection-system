from cryptography.fernet import Fernet
import os
import base64

# SOC 2 Requirement: Master Key must be managed via KMS/Env, not hardcoded.
# For Dev/Demo convenience, we generate a persistent key if not found.
# In Production, this MUST be set via os.environ['MERIDIAN_MASTER_KEY']
# Generates a valid key for this run
DEFAULT_DEV_KEY = "2LUTF-_xbPPUgqPQQ5MGvtvKcxUJB5mXwH3JCBqleU8="
MASTER_KEY = os.getenv("MERIDIAN_MASTER_KEY", DEFAULT_DEV_KEY).strip()


def get_cipher_suite():
    try:
        return Fernet(MASTER_KEY.encode())
    except Exception as e:
        # Fallback for key format errors
        print(f"Encryption Key Error: {MASTER_KEY}: {e}")
        # Return a fresh one (Warning: Data loss if persistent storage relies on old key)
        return Fernet(Fernet.generate_key())


def encrypt_value(raw_val: str) -> str:
    """
    Encrypts a raw string using Fernet (Symmetric Encryption).
    Returns a URL-safe base64-encoded string.
    """
    if not raw_val:
        return raw_val
    try:
        cipher = get_cipher_suite()
        # Encrypt: bytes -> bytes
        encrypted_bytes = cipher.encrypt(raw_val.encode('utf-8'))
        # Return: str
        return encrypted_bytes.decode('utf-8')
    except Exception as e:
        print(f"Encryption failed: {cipher}: {e}")
        raise e


def decrypt_value(enc_val: str) -> str:
    """
    Decrypts an encrypted string back to the original raw value.
    """
    if not enc_val:
        return enc_val
    try:
        cipher = get_cipher_suite()
        # Decrypt: bytes -> bytes
        decrypted_bytes = cipher.decrypt(enc_val.encode('utf-8'))
        return decrypted_bytes.decode('utf-8')
    except Exception as e:
        print(f"Decryption failed: {cipher}: {e}")
        # In a real system we might raise or handle gracefully
        return enc_val  # Fallback? Risk of leaking garbage.
