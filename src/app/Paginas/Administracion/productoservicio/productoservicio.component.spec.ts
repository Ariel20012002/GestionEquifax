import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductoservicioComponent } from './productoservicio.component';

describe('ProductoservicioComponent', () => {
  let component: ProductoservicioComponent;
  let fixture: ComponentFixture<ProductoservicioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductoservicioComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductoservicioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
