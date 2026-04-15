package routes

import (
	"backend/controllers"
	"backend/middleware"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func SetupRoutes(r *gin.Engine, db *gorm.DB) {
	api := r.Group("/api")
	{
		authController := controllers.NewAuthController(db)
		api.POST("/auth/register", authController.Register)
		api.POST("/auth/login", authController.Login)

		studentController := controllers.NewStudentController(db)
		api.GET("/students", studentController.GetAllStudents)
		api.GET("/students/:id", studentController.GetStudentByID)

		skillController := controllers.NewSkillController(db)
		api.GET("/skills", skillController.GetAllSkills)

		protected := api.Group("/")
		protected.Use(middleware.JWTAuthMiddleware())
		{
			profileController := controllers.NewProfileController(db)
			protected.GET("/profile", profileController.GetProfile)
			protected.PUT("/profile", profileController.UpdateProfile)

			achievementController := controllers.NewAchievementController(db)
			protected.POST("/achievements", achievementController.Upload)
			protected.DELETE("/achievements/:id", achievementController.Delete)

			skillController := controllers.NewSkillController(db)
			protected.POST("/skills", skillController.AddSkill)
			protected.DELETE("/skills/:id", skillController.RemoveSkill)
			protected.POST("/profile/avatar", profileController.UploadAvatar)
		}
	}
	r.Static("/uploads", "./uploads")
}
