import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TipocorreoComponent } from './tipocorreo.component';

describe('TipocorreoComponent', () => {
  let component: TipocorreoComponent;
  let fixture: ComponentFixture<TipocorreoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TipocorreoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TipocorreoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
