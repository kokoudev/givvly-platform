package main

import (
	"context"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"
)

func main() {
	log.Println("Starting GIVVLY Workers...")

	// Create context that listens for shutdown signals
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	// Start workers
	go startMediaWorker(ctx)
	go startJobWorker(ctx)
	go startPaymentWorker(ctx)
	go startNotificationWorker(ctx)

	// Wait for shutdown signal
	<-ctx.Done()
	log.Println("Shutting down workers...")

	// Give workers time to finish current jobs
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	// In a real implementation, we would signal workers to stop gracefully
	<-shutdownCtx.Done()
	log.Println("Workers stopped")
}

func startMediaWorker(ctx context.Context) {
	log.Println("Media worker started")
	<-ctx.Done()
	log.Println("Media worker stopped")
}

func startJobWorker(ctx context.Context) {
	log.Println("Job worker started")
	<-ctx.Done()
	log.Println("Job worker stopped")
}

func startPaymentWorker(ctx context.Context) {
	log.Println("Payment worker started")
	<-ctx.Done()
	log.Println("Payment worker stopped")
}

func startNotificationWorker(ctx context.Context) {
	log.Println("Notification worker started")
	<-ctx.Done()
	log.Println("Notification worker stopped")
}