----------------------------------------------------

# Włączenie backend, w kolejności:
cd backend

pip install -r requirements.txt

python init_db.py

uvicorn app.main:app --reload

# Backend działa na: http://localhost:8000

----------------------------------------------------

# Włączenie frontend, w kolejności:
cd frontend

npm install

npm start

# Frontend działa na: http://localhost:3000

----------------------------------------------------

# Dane do logowania:
# Email	  kurier@test.com
# Hasło	  haslo123

----------------------------------------------------
