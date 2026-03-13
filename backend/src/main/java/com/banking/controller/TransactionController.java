package com.banking.controller;

import com.banking.dto.TransferRequest;
import com.banking.model.Transaction;
import com.banking.repository.TransactionRepository;
import com.banking.service.LLMService;
import com.banking.service.TransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class TransactionController {

    private final TransactionService transactionService;
    private final TransactionRepository transactionRepository;
    private final LLMService llmService;

    @PostMapping("/transfer")
    public ResponseEntity<Transaction> transfer(@Valid @RequestBody TransferRequest req) {
        Transaction transaction = transactionService.transfer(
                req.getFromAccountNumber(),
                req.getToAccountNumber(),
                req.getAmount(),
                req.getDescription());
        return ResponseEntity.ok(transaction);
    }

    @GetMapping("/account/{accountId}")
    public ResponseEntity<Page<Transaction>> getTransactions(
            @PathVariable Long accountId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(transactionService.getTransactions(accountId, page, size));
    }

    @GetMapping("/insights/{accountId}")
    public ResponseEntity<Map<String, String>> getInsights(@PathVariable Long accountId) {
        List<Transaction> recent = transactionRepository
                .findByAccountId(accountId, PageRequest.of(0, 20)).getContent();
        String insights = llmService.getSpendingInsights(recent);
        return ResponseEntity.ok(Map.of("insights", insights));
    }

    @GetMapping("/export/{accountId}")
    public ResponseEntity<byte[]> exportStatement(@PathVariable Long accountId) {
        List<Transaction> transactions = transactionRepository
                .findByAccountId(accountId, PageRequest.of(0, 1000)).getContent();

        StringBuilder csv = new StringBuilder("Date,Type,Amount,Category,Description\n");
        transactions.forEach(tx -> csv.append(String.format("%s,%s,%s,%s,%s\n",
                tx.getTransactionDate(), tx.getType(), tx.getAmount(),
                tx.getCategory(), tx.getDescription() != null ? tx.getDescription() : "")));

        byte[] bytes = csv.toString().getBytes();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=statement.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(bytes);
    }
}
