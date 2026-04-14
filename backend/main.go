package main

import (
	"log"

	"backend/models"
	"backend/routes"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

func main() {
	db, err := gorm.Open(sqlite.Open("portfolio.db"), &gorm.Config{})

	if err != nil {
		log.Fatal("Failed to connect db", err)
	}

	// Тут создадим таблички в эскулайте, он их тянет с models.go. Хранятся в бинарнике.

	err = db.AutoMigrate(&models.User{}, &models.Achievement{}, &models.Testimonial{}, &models.Skill{})
	if err != nil {
		log.Fatal("failed to migrate: ", err)
	}

	log.Println("successfuly created tables in portfolio.db")

	r := gin.Default()

	// 4. Настраиваем CORS (чтобы React мог обращаться к нашему API)
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173"}, // Адрес фронтенда
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	// 5. Настраиваем маршруты
	routes.SetupRoutes(r, db)

	// 6. Запускаем сервер на порту 8080
	log.Println("🚀 Сервер запущен на http://localhost:8080")
	r.Run(":8080")

}
