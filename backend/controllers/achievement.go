package controllers

import (
	"backend/models"
	"net/http"
	"path/filepath"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type AchievementController struct {
	DB *gorm.DB
}

func NewAchievementController(db *gorm.DB) *AchievementController {
	return &AchievementController{DB: db}
}

func (ac *AchievementController) Upload(c *gin.Context) {
	userID := c.GetUint("user_id")

	title := c.PostForm("title")
	description := c.PostForm("description")
	issuedDateStr := c.PostForm("issued_date")

	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Файл не загружен"})
		return
	}

	// Генерируем уникальное имя файла
	ext := filepath.Ext(file.Filename)
	filename := uuid.New().String() + ext
	filePath := filepath.Join("uploads", filename)

	if err := c.SaveUploadedFile(file, filePath); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Не удалось сохранить файл"})
		return
	}

	issuedDate, _ := time.Parse("2006-01-02", issuedDateStr)

	achievement := models.Achievement{
		StudentID:   userID,
		Title:       title,
		Description: description,
		FilePath:    "/uploads/" + filename,
		IssuedDate:  issuedDate,
		Verified:    false,
	}

	if err := ac.DB.Create(&achievement).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Не удалось сохранить запись"})
		return
	}

	c.JSON(http.StatusCreated, achievement)
}

func (ac *AchievementController) Delete(c *gin.Context) {
	userID := c.GetUint("user_id")
	id := c.Param("id")

	var achievement models.Achievement
	if err := ac.DB.Where("id = ? AND student_id = ?", id, userID).First(&achievement).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Достижение не найдено"})
		return
	}

	// Удаляем файл (опционально)
	// os.Remove("." + achievement.FilePath)

	ac.DB.Delete(&achievement)
	c.JSON(http.StatusOK, gin.H{"message": "Достижение удалено"})
}
