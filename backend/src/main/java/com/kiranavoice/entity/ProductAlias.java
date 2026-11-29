package com.kiranavoice.entity;

import com.kiranavoice.enums.Language;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
        name = "product_aliases",
        uniqueConstraints = @UniqueConstraint(
                columnNames = {"product_id", "alias_name", "language"}
        )
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductAlias {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(name = "alias_name", nullable = false)
    private String aliasName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Language language;
}