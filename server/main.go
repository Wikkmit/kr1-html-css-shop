

package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"time"
)


func loadCatalog() (Catalog, error) {
	data, err := os.ReadFile("catalog.json")
	if err != nil {
		return nil, fmt.Errorf("catalog.json: %w", err)
	}
	var list []Product
	if err := json.Unmarshal(data, &list); err != nil {
		return nil, fmt.Errorf("catalog.json: %w", err)
	}
	cat := make(Catalog, len(list))
	for _, p := range list {
		cat[p.ID] = p
	}
	return cat, nil
}

type server struct{ catalog Catalog }

func (s *server) routes() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/health", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})
	mux.HandleFunc("POST /api/cart/total", s.handleCartTotal)
	mux.HandleFunc("GET /api/installment/plans", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, InstallmentPlans())
	})
	mux.HandleFunc("POST /api/installment", s.handleInstallment)
	return mux
}

func (s *server) handleCartTotal(w http.ResponseWriter, r *http.Request) {
	var req CartRequest
	if !decodeBody(w, r, &req) {
		return
	}
	res, err := CalcCart(s.catalog, req)
	if err != nil {
		writeError(w, http.StatusBadRequest, err)
		return
	}
	writeJSON(w, http.StatusOK, res)
}

func (s *server) handleInstallment(w http.ResponseWriter, r *http.Request) {
	var req InstallmentRequest
	if !decodeBody(w, r, &req) {
		return
	}
	res, err := CalcInstallment(req)
	if err != nil {
		writeError(w, http.StatusBadRequest, err)
		return
	}
	writeJSON(w, http.StatusOK, res)
}

func decodeBody(w http.ResponseWriter, r *http.Request, dst any) bool {
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(dst); err != nil {
		writeError(w, http.StatusBadRequest, fmt.Errorf("некорректный JSON: %w", err))
		return false
	}
	if _, err := dec.Token(); !errors.Is(err, io.EOF) {
		writeError(w, http.StatusBadRequest, errors.New("в теле запроса лишние данные после JSON"))
		return false
	}
	return true
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(v); err != nil {
		log.Printf("ошибка записи ответа: %v", err)
	}
}

func writeError(w http.ResponseWriter, status int, err error) {
	writeJSON(w, status, map[string]string{"error": err.Error()})
}

func main() {
	cat, err := loadCatalog()
	if err != nil {
		log.Fatal(err)
	}
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	srv := &http.Server{
		Addr:              ":" + port,
		Handler:           (&server{catalog: cat}).routes(),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      10 * time.Second,
	}
	log.Printf("NEXORA calc server: http://localhost:%s (товаров в каталоге: %d)", port, len(cat))
	log.Fatal(srv.ListenAndServe())
}
