package controllers

import (
	"backend/models"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type StudentController struct {
	DB *gorm.DB
}

func NewStudentController(db *gorm.DB) *StudentController {
	return &StudentController{DB: db}
}

func (sc *StudentController) GetAllStudents(c *gin.Context) {
	var students []models.User
	query := sc.DB.Model(&models.User{}).Where("role = ?", "student")

	if group := c.Query("group"); group != "" {
		query = query.Where("group_name = ?", group)
	}
	if search := c.Query("search"); search != "" {
		query = query.Where("full_name LIKE ?", "%"+search+"%")
	}
	if skill := c.Query("skill"); skill != "" {
		// Подзапрос: выбрать user_id из student_skills, где skill.name = skill
		subQuery := sc.DB.Table("student_skills").
			Select("user_id"). // важно: колонка user_id, не student_id
			Joins("JOIN skills ON skills.id = student_skills.skill_id").
			Where("LOWER(skills.name) = LOWER(?)", skill)
		query = query.Where("id IN (?)", subQuery)
	}

	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	offset := (page - 1) * limit

	var total int64
	query.Count(&total)

	query.Preload("Skills").
		Preload("Achievements").
		Limit(limit).Offset(offset).Find(&students)

	c.JSON(http.StatusOK, gin.H{
		"data":  students,
		"total": total,
		"page":  page,
		"limit": limit,
	})
}

func (sc *StudentController) GetStudentByID(c *gin.Context) {
	id := c.Param("id")
	var student models.User
	if err := sc.DB.Where("role = ?", "student").Preload("Skills").Preload("Achievements").Preload("Testimonials", "is_public = ?", true).First(&student, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Студент не найден"})
		return
	}
	c.JSON(http.StatusOK, student)
}
