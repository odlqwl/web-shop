<template>
  <div class="profile-container">
    <div class="profile-card">

      <h2 class="title">Мой профиль</h2>

      <div class="avatar-section">
        <img
          :src="preview || defaultAvatar"
          class="avatar"
        />

        <input type="file" @change="handleFile" class="file-input" />
      </div>

      <div v-if="user" class="info">
        <p><span>Имя:</span> {{ user.name }}</p>
        <p><span>Email:</span> {{ user.email }}</p>
      </div>

      <div v-else>
        Загрузка...
      </div>

      <button class="logout" @click="logout">Выйти</button>

    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      user: null,
      preview: null,
      defaultAvatar: "https://cdn-icons-png.flaticon.com/512/149/149071.png",
    };
  },

  async mounted() {
    try {
      const res = await this.$api.get("/auth/me", {
        headers: {
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
      });

      this.user = res.data;
    } catch (e) {
      this.$router.push("/login");
    }
  },

  methods: {
    handleFile(e) {
      const file = e.target.files[0];
      if (file) {
        this.preview = URL.createObjectURL(file);
      }
    },

    logout() {
      localStorage.removeItem("token");
      this.$router.push("/login");
    },
  },
};
</script>

<style scoped>
.profile-container {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.profile-card {
  background: white;
  padding: 40px;
  border-radius: 20px;
  width: 320px;
  text-align: center; 
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}

.info {
  display: flex;
  flex-direction: column;
  align-items: flex-start; 
  margin-top: 15px;
}

.info p {
  margin: 6px 0;
  font-size: 14px;
  text-align: left;
}

.title {
  margin-bottom: 20px;
  font-size: 22px;
  font-weight: bold;
}

.avatar-section {
  margin-bottom: 20px;
}

.avatar {
  width: 110px;
  height: 110px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 10px;
  border: 3px solidrgb(98, 113, 179);
}

.file-input {
  font-size: 12px;
}

.info span {
  font-weight: bold;
}

.logout {
  margin-top: 20px;
  padding: 10px;
  width: 100%;
  border: none;
  border-radius: 10px;
  background:rgb(77, 184, 255);
  color: white;
  cursor: pointer;
  transition: 0.3s;
}

.logout:hover {
  background:rgb(58, 0, 230);
}
</style>