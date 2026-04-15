package controllers

import (
	"backend/models"
	"net/http"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type SkillController struct {
	DB *gorm.DB
}

func NewSkillController(db *gorm.DB) *SkillController {
	return &SkillController{DB: db}
}

type AddSkillInput struct {
	SkillName string `json:"skill_name" binding:"required"`
}

func (sc *SkillController) AddSkill(c *gin.Context) {
	userID := c.GetUint("user_id")
	var input AddSkillInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Ищем или создаём навык
	var skill models.Skill
	sc.DB.Where("name = ?", input.SkillName).FirstOrCreate(&skill, models.Skill{Name: input.SkillName})

	// Связываем со студентом
	var user models.User
	if err := sc.DB.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Пользователь не найден"})
		return
	}
	sc.DB.Model(&user).Association("Skills").Append(&skill)

	c.JSON(http.StatusOK, gin.H{"message": "Навык добавлен", "skill": skill})
}

func (sc *SkillController) RemoveSkill(c *gin.Context) {
	userID := c.GetUint("user_id")
	skillID := c.Param("id")

	var user models.User
	if err := sc.DB.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Пользователь не найден"})
		return
	}

	var skill models.Skill
	if err := sc.DB.First(&skill, skillID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Навык не найден"})
		return
	}

	sc.DB.Model(&user).Association("Skills").Delete(&skill)
	c.JSON(http.StatusOK, gin.H{"message": "Навык удалён"})
}

func (sc *SkillController) GetAllSkills(c *gin.Context) {
	var skills []models.Skill
	sc.DB.Find(&skills)
	names := make([]string, len(skills))
	for i, s := range skills {
		names[i] = s.Name
	}
	c.JSON(http.StatusOK, names)
}
