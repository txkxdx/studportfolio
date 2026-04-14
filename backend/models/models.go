package models

import (
	"time"

	"gorm.io/gorm"
)

type User struct {
	ID           uint           `gorm:"primarykey" json:"id"`
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
	DeletedAt    gorm.DeletedAt `gorm:"index" json:"-"` // мягкое удаление
	Email        string         `gorm:"uniqueIndex;not null" json:"email"`
	PasswordHash string         `gorm:"not null" json:"-"`
	Role         string         `gorm:"not null;default:student" json:"role"` // student, teacher, admin
	FullName     string         `json:"full_name"`
	GroupName    string         `json:"group_name"`
	AvatarURL    string         `json:"avatar_url"`

	// Связи
	Achievements []Achievement `gorm:"foreignKey:StudentID"`
	Testimonials []Testimonial `gorm:"foreignKey:StudentID"`
	Skills       []Skill       `gorm:"many2many:student_skills;"`
}

type Achievement struct {
	ID          uint      `gorm:"primarykey" json:"id"`
	CreatedAt   time.Time `json:"created_at"`
	StudentID   uint      `json:"student_id"`
	Title       string    `json:"title"`
	Description string    `json:"description"`
	FilePath    string    `json:"file_path"`
	IssuedDate  time.Time `json:"issued_date"`
	Verified    bool      `gorm:"default:false" json:"verified"`
}

type Testimonial struct {
	ID        uint      `gorm:"primarykey" json:"id"`
	CreatedAt time.Time `json:"created_at"`
	StudentID uint      `json:"student_id"`
	TeacherID uint      `json:"teacher_id"`
	Content   string    `json:"content"`
	IsPublic  bool      `gorm:"default:true" json:"is_public"`
}

type Skill struct {
	ID   uint   `gorm:"primarykey" json:"id"`
	Name string `gorm:"uniqueIndex;not null" json:"name"`
}
