<template>
    <div class="auth-container">
      <div class="auth-card">
        <h2>Регистрация</h2>
  
        <input v-model="name" placeholder="Имя" />
        <p class="error">{{ errors.name }}</p>
  
        <input v-model="email" placeholder="Email" />
        <p class="error">{{ errors.email }}</p>
  
        <input v-model="password" type="password" placeholder="Пароль" />
        <p class="error">{{ errors.password }}</p>
  
        <button @click="handleRegister">Зарегистрироваться</button>
  
        <p class="error server-error">{{ serverError }}</p>
  
        <p class="link">
          Уже есть аккаунт?
          <span @click="$router.push('/login')">Войти</span>
        </p>
      </div>
    </div>
  </template>
  
  <script>
  export default {
    data() {
      return {
        name: "",
        email: "",
        password: "",
        errors: {},
        serverError: "",
      };
    },
  
    methods: {
      validate() {
        this.errors = {};
        this.serverError = "";
  
        if (!this.name) {
          this.errors.name = "Введите имя";
        }
  
        if (!this.email) {
          this.errors.email = "Введите email";
        } else if (!/\S+@\S+\.\S+/.test(this.email)) {
          this.errors.email = "Некорректный email";
        }
  
        if (!this.password) {
          this.errors.password = "Введите пароль";
        } else if (this.password.length < 6) {
          this.errors.password = "Минимум 6 символов";
        }
  
        return Object.keys(this.errors).length === 0;
      },
  
      async handleRegister() {
  if (!this.validate()) return;

  try {
    const res = await this.$api.post("/auth/register", {
      name: this.name,
      email: this.email,
      password: this.password,
    });

    localStorage.setItem("token", res.data.token);

    this.$router.push("/");

  } catch (e) {
    this.serverError = "Ошибка регистрации";
  }
    },
    },
  };
  </script>
  
  <style scoped>
  .auth-container {
    height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background: linear-gradient(135deg, #667eea,rgb(155, 75, 162));
  }
  
  .auth-card {
    background: white;
    padding: 40px;
    border-radius: 30px;
    width: 300px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    text-align: center;
  }
  
  .auth-card h2 {
    margin-bottom: 20px;
  }
  
  .auth-card input {
    width: 100%;
    padding: 10px;
    margin-bottom: 5px;
    border-radius: 10px;
    border: 1px solid #ddd;
  }
  
  .auth-card button {
    width: 100%;
    padding: 10px;
    margin-top: 10px;
    border: none;
    border-radius: 10px;
    background:rgb(234, 102, 102);
    color: white;
    cursor: pointer;
    transition: 0.3s;
  }
  
  .auth-card button:hover {
    background:rgb(101, 216, 90);
  }
  
  .error {
    color: red;
    font-size: 12px;
    margin-bottom: 10px;
  }
  
  .server-error {
    margin-top: 10px;
  }
  
  .link {
    margin-top: 15px;
  }
  
  .link span {
    color: #667eea;
    cursor: pointer;
  }
  </style>