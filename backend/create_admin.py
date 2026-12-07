from getpass import getpass

from app.database import SessionLocal
from app.models.admin import Admin
from app.security import hash_password


def create_admin():

    db = SessionLocal()

    try:
        print("\n===== KOTTAIVASAL TEMPLE ADMIN CREATION =====\n")

        username = input("Enter Admin Username: ").strip()
        email = input("Enter Admin Email: ").strip().lower()

        if not username or not email:
            print("Username and Email are required!")
            return

        # Check existing account
        existing_admin = db.query(Admin).filter(
            (Admin.username == username) |
            (Admin.email == email)
        ).first()

        if existing_admin:
            print("Admin username or email already exists!")
            return

        # Secure password input
        password = getpass("Enter Admin Password: ")

        if len(password) < 8:
            print("Password must contain at least 8 characters.")
            return

        confirm_password = getpass("Confirm Admin Password: ")

        if password != confirm_password:
            print("Passwords do not match!")
            return

        # Create admin account
        new_admin = Admin(
            username=username,
            email=email,
            hashed_password=hash_password(password),
            role="admin",
            is_active=True
        )

        db.add(new_admin)
        db.commit()

        print("\nAdmin Account Created Successfully!")
        print("Username:", username)
        print("Email:", email)
        print("Role: admin")

    except Exception as error:
        db.rollback()
        print("Admin Creation Failed:", error)

    finally:
        db.close()


if __name__ == "__main__":
    create_admin()