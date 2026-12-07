from sqlalchemy import text
from app.database import engine

try:
    with engine.connect() as connection:
        result = connection.execute(
            text("SELECT current_database()")
        )

        print("Database Connected Successfully!")
        print("Database Name:", result.scalar())

except Exception as error:
    print("Database Connection Failed!")
    print(error)