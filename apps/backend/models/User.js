const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email é obrigatório"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    sessionVersion: { type: Number, default: 0 },
    password: {
      select: false,
      type: String,
      required: function () {
        return !this.googleId; // Senha é obrigatória apenas se não for login com Google
      },
      minlength: [6, "Senha deve ter pelo menos 6 caracteres"],
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    name: {
      type: String,
      required: [true, "Nome é obrigatório"],
      trim: true,
      maxlength: [100, "Nome muito longo"],
    },
    avatar: {
      type: String,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
  },
  {
    optimisticConcurrency: true,
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Virtual para popular personagens
userSchema.virtual("characters", {
  ref: "Character",
  localField: "_id",
  foreignField: "userId",
});

// Middleware para hash da senha antes de salvar
userSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// Método para comparar senhas
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Método para remover senha do JSON
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  delete user.googleId;
  delete user.sessionVersion;
  return user;
};

// Índices para performance

userSchema.index({ createdAt: -1 });

module.exports = mongoose.model("User", userSchema);
